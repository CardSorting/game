'use client';

import { useState, useEffect, useRef } from 'react';
import { serviceRegistry } from '../../infrastructure/di';
import { Emulator, EmulatorId } from '../../domain/entities/Emulator';
import { Game, GameId } from '../../domain/entities/Game';
import type { CommandBus } from '../../application/cqrs/CommandBus';
import type { QueryBus } from '../../application/cqrs/QueryBus';
import { EmulatorAction } from '../../application/commands/EmulatorControlCommand';
import { EmulatorService } from '../../domain/services/EmulatorService';
import { EmulatorRepository } from '../../domain/repositories/EmulatorRepository';
import { FileSystemService } from '../../infrastructure/services/FileSystemService';

export interface UseEmulatorResult {
  emulator: Emulator | null;
  currentGame: Game | null;
  isLoaded: boolean;
  isInitialized: boolean;
  error: string | null;
  loadGame: (file: File, biosFile?: File) => Promise<void>;
  loadGameFromUrl: (romUrl: string, biosUrl?: string) => Promise<void>;
  pauseGame: () => Promise<void>;
  resumeGame: () => Promise<void>;
  resetGame: () => Promise<void>;
  toggleFullscreen: () => Promise<void>;
  saveGameState: () => Promise<ArrayBuffer | null>;
  loadGameState: (saveData: ArrayBuffer) => Promise<void>;
}

export function useEmulator(): UseEmulatorResult {
  const [emulator, setEmulator] = useState<Emulator | null>(null);
  const [currentGame, setCurrentGame] = useState<Game | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [emulatorSaved, setEmulatorSaved] = useState(false);
  
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const commandBus = useRef<CommandBus>(serviceRegistry.resolve('CommandBus'));
  const queryBus = useRef<QueryBus>(serviceRegistry.resolve('QueryBus'));
  const emulatorService = useRef<EmulatorService>(serviceRegistry.resolve(EmulatorService));
  const emulatorRepository = useRef<EmulatorRepository>(serviceRegistry.resolve('EmulatorRepository'));
  const fileSystemService = useRef<FileSystemService>(serviceRegistry.resolve(FileSystemService));

  useEffect(() => {
    const checkGBAAvailability = () => {
      if (window.GameBoyAdvance) {
        initializeEmulator();
      } else {
        // Retry after a short delay if GameBoyAdvance is not yet available
        setTimeout(checkGBAAvailability, 100);
      }
    };

    checkGBAAvailability();
  }, []);

  const initializeEmulator = async () => {
    try {
      console.log('Initializing emulator...');
      const newEmulator = emulatorService.current.createEmulator();
      console.log('Emulator created:', newEmulator);
      
      setEmulator(newEmulator);
      setIsInitialized(true);
      console.log('Emulator initialization complete');
    } catch (err) {
      console.error('Failed to initialize emulator:', err);
      setError(err instanceof Error ? err.message : 'Failed to initialize emulator');
    }
  };

  const setCanvas = async (canvas: HTMLCanvasElement) => {
    console.log('Setting canvas:', canvas);
    canvasRef.current = canvas;
    if (emulator && canvas && !isLoaded && !emulatorSaved) {
      try {
        console.log('Attempting to initialize emulator with canvas...');
        const service = emulatorService.current as any;
        if (service.initializeEmulator) {
          console.log('Calling initializeEmulator...');
          await service.initializeEmulator(emulator, canvas);
          console.log('Emulator initialized successfully');
          
          // Save emulator to repository AFTER it's fully initialized (only once)
          await emulatorRepository.current.save(emulator);
          console.log('Emulator saved to repository');
          setEmulatorSaved(true);
        }
        setIsLoaded(true);
        console.log('isLoaded set to true');
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to set canvas';
        console.error('Emulator initialization failed:', errorMessage, err);
        setError(errorMessage);
      }
    } else {
      console.log('Skipping canvas setup:', { emulator: !!emulator, canvas: !!canvas, isLoaded, emulatorSaved });
    }
  };

  const loadGame = async (file: File, biosFile?: File) => {
    if (!emulator) {
      throw new Error('Emulator not initialized');
    }

    try {
      setError(null);
      
      // First create the game
      const createResult = await commandBus.current.execute({
        type: 'CreateGameCommand',
        name: file.name.replace('.gba', ''),
        romFile: file,
        biosFile
      }) as any;

      if (!createResult.success) {
        setError(createResult.error || 'Failed to create game');
        return;
      }

      // Then load the game
      const loadResult = await commandBus.current.execute({
        type: 'LoadGameCommand',
        emulatorId: emulator.id,
        gameId: createResult.gameId,
        romFile: file,
        biosFile
      }) as any;

      if (loadResult.success) {
        // Get the game from the repository
        const gameResult = await queryBus.current.execute({
          type: 'GetGameQuery',
          gameId: createResult.gameId
        }) as any;

        if (gameResult.success && gameResult.game) {
          setCurrentGame(Game.fromState(gameResult.game));
        }
      } else {
        setError(loadResult.error || 'Failed to load game');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load game');
    }
  };

  const loadGameFromUrl = async (romUrl: string, biosUrl?: string) => {
    if (!emulator) {
      throw new Error('Emulator not initialized');
    }

    try {
      setError(null);
      
      const romFile = await fileSystemService.current.loadRomFromUrl(romUrl);
      const biosFile = biosUrl ? await fileSystemService.current.loadBiosFromUrl(biosUrl) : undefined;
      
      // Create File objects for the command bus
      const fakeRomFile = new File([romFile.data], romFile.filename, { type: 'application/octet-stream' });
      const fakeBiosFile = biosFile ? new File([biosFile.data], biosFile.filename, { type: 'application/octet-stream' }) : undefined;

      // First create the game
      const createResult = await commandBus.current.execute({
        type: 'CreateGameCommand',
        name: romUrl.split('/').pop()?.replace('.gba', '') || 'Game',
        romFile: fakeRomFile,
        biosFile: fakeBiosFile
      }) as any;

      if (!createResult.success) {
        setError(createResult.error || 'Failed to create game');
        return;
      }

      // Then load the game
      const loadResult = await commandBus.current.execute({
        type: 'LoadGameCommand',
        emulatorId: emulator.id,
        gameId: createResult.gameId,
        romFile: fakeRomFile,
        biosFile: fakeBiosFile
      }) as any;

      if (loadResult.success) {
        // Get the game from the repository
        const gameResult = await queryBus.current.execute({
          type: 'GetGameQuery',
          gameId: createResult.gameId
        }) as any;

        if (gameResult.success && gameResult.game) {
          setCurrentGame(Game.fromState(gameResult.game));
        }
      } else {
        setError(loadResult.error || 'Failed to load game from URL');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load game from URL');
    }
  };

  const pauseGame = async () => {
    if (!emulator) return;
    
    const result = await commandBus.current.execute({
      type: 'EmulatorControlCommand',
      emulatorId: emulator.id,
      action: EmulatorAction.PAUSE
    }) as any;

    if (!result.success) {
      setError(result.error || 'Failed to pause game');
    }
  };

  const resumeGame = async () => {
    if (!emulator) return;
    
    const result = await commandBus.current.execute({
      type: 'EmulatorControlCommand',
      emulatorId: emulator.id,
      action: EmulatorAction.RESUME
    }) as any;

    if (!result.success) {
      setError(result.error || 'Failed to resume game');
    }
  };

  const resetGame = async () => {
    if (!emulator) return;
    
    const result = await commandBus.current.execute({
      type: 'EmulatorControlCommand',
      emulatorId: emulator.id,
      action: EmulatorAction.RESET
    }) as any;

    if (!result.success) {
      setError(result.error || 'Failed to reset game');
    }
  };

  const toggleFullscreen = async () => {
    if (!emulator) return;
    
    const result = await commandBus.current.execute({
      type: 'EmulatorControlCommand',
      emulatorId: emulator.id,
      action: EmulatorAction.TOGGLE_FULLSCREEN
    }) as any;

    if (!result.success) {
      setError(result.error || 'Failed to toggle fullscreen');
    }
  };

  const saveGameState = async (): Promise<ArrayBuffer | null> => {
    if (!emulator) return null;
    
    const result = await commandBus.current.execute({
      type: 'EmulatorControlCommand',
      emulatorId: emulator.id,
      action: EmulatorAction.SAVE_STATE
    }) as any;

    if (result.success) {
      return result.data;
    } else {
      setError(result.error || 'Failed to save game state');
      return null;
    }
  };

  const loadGameState = async (saveData: ArrayBuffer) => {
    if (!emulator) return;
    
    const result = await commandBus.current.execute({
      type: 'EmulatorControlCommand',
      emulatorId: emulator.id,
      action: EmulatorAction.LOAD_STATE,
      data: saveData
    }) as any;

    if (!result.success) {
      setError(result.error || 'Failed to load game state');
    }
  };

  return {
    emulator,
    currentGame,
    isLoaded,
    isInitialized,
    error,
    loadGame,
    loadGameFromUrl,
    pauseGame,
    resumeGame,
    resetGame,
    toggleFullscreen,
    saveGameState,
    loadGameState,
    setCanvas
  } as UseEmulatorResult & { setCanvas: (canvas: HTMLCanvasElement) => void };
}
