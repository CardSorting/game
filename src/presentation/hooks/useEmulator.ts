'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { serviceRegistry } from '../../infrastructure/di';
import { Emulator } from '../../domain/entities/Emulator';
import { Game } from '../../domain/entities/Game';
import { RomFile } from '../../domain/valueObjects/RomFile';
import { BiosFile } from '../../domain/valueObjects/BiosFile';
import type { CommandBus } from '../../application/cqrs/CommandBus';
import type { QueryBus } from '../../application/cqrs/QueryBus';
import { EmulatorControlCommand } from '../../application/commands/EmulatorControlCommand';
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
  getGBAInstance: () => any;
  setCanvas: (canvas: HTMLCanvasElement) => void;
}

export function useEmulator(): UseEmulatorResult {
  const [emulator, setEmulator] = useState<Emulator | null>(null);
  const [currentGame, setCurrentGame] = useState<Game | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [emulatorSaved, setEmulatorSaved] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const commandBus = useRef<CommandBus>(serviceRegistry.resolve('CommandBus'));
  const queryBus = useRef<QueryBus>(serviceRegistry.resolve('QueryBus'));
  const emulatorService = useRef<EmulatorService>(serviceRegistry.resolve(EmulatorService));
  const emulatorRepository = useRef<EmulatorRepository>(serviceRegistry.resolve('EmulatorRepository'));
  const fileSystemService = useRef<FileSystemService>(serviceRegistry.resolve(FileSystemService));

  useEffect(() => {
    const checkGBAAvailability = () => {
      if (window.GameBoyAdvance && !isInitialized) {
        initializeEmulator();
      } else if (!window.GameBoyAdvance) {
        // Retry after a short delay if GameBoyAdvance is not yet available
        setTimeout(checkGBAAvailability, 100);
      }
    };

    checkGBAAvailability();
  }, [isInitialized]);

  const initializeEmulator = async () => {
    try {
      console.log('Initializing emulator...');
      const newEmulator = emulatorService.current.createEmulator();
      console.log('Emulator created:', newEmulator);
      
      // Save emulator to repository immediately after creation
      await emulatorRepository.current.save(newEmulator);
      console.log('Emulator saved to repository');
      
      setEmulator(newEmulator);
      setIsInitialized(true);
      console.log('Emulator initialization complete');
    } catch (err) {
      console.error('Failed to initialize emulator:', err);
      setError(err instanceof Error ? err.message : 'Failed to initialize emulator');
    }
  };

  const setCanvas = useCallback(async (canvas: HTMLCanvasElement) => {
    console.log('Setting canvas:', canvas);
    
    // Prevent multiple simultaneous initializations
    if (isInitializing) {
      console.log('Canvas initialization already in progress, skipping');
      return;
    }
    
    // Prevent multiple setCanvas calls with the same canvas
    if (canvasRef.current === canvas) {
      console.log('Canvas already set to this element, skipping');
      return;
    }
    
    // Check if emulator is already loaded to prevent redundant initialization
    if (isLoaded) {
      console.log('Emulator already loaded, skipping canvas setup');
      return;
    }
    
    canvasRef.current = canvas;
    
    if (emulator && canvas && !isLoaded && !emulatorSaved && isInitialized) {
      try {
        setIsInitializing(true);
        console.log('Attempting to initialize emulator with canvas...');
        const service = emulatorService.current as any;
        if (service.initializeEmulator) {
          console.log('Calling initializeEmulator...');
          await service.initializeEmulator(emulator, canvas);
          console.log('Emulator initialized successfully');
          
          // Update emulator in repository after canvas initialization
          await emulatorRepository.current.save(emulator);
          console.log('Emulator updated in repository');
          setEmulatorSaved(true);
        }
        setIsLoaded(true);
        console.log('isLoaded set to true');
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to set canvas';
        console.error('Emulator initialization failed:', errorMessage, err);
        setError(errorMessage);
      } finally {
        setIsInitializing(false);
      }
    } else {
      console.log('Skipping canvas setup:', { emulator: !!emulator, canvas: !!canvas, isLoaded, emulatorSaved, isInitializing, isInitialized });
    }
  }, [emulator, isInitialized, isLoaded, emulatorSaved, isInitializing]);

  const loadGame = async (file: File, biosFile?: File) => {
    if (!emulator) {
      throw new Error('Emulator not initialized');
    }

    if (!isLoaded) {
      throw new Error('Emulator not fully loaded yet');
    }

    if (isInitializing) {
      throw new Error('Emulator is still initializing');
    }

    try {
      setError(null);
      
      // Convert File objects to value objects
      const romFile = await RomFile.fromFile(file);
      const biosFileValue = biosFile ? await BiosFile.fromFile(biosFile) : undefined;

      // First create the game
      const createResult = await commandBus.current.execute({
        type: 'CreateGameCommand',
        name: file.name.replace('.gba', ''),
        romFile,
        biosFile: biosFileValue
      }) as any;

      if (!createResult.success) {
        setError(createResult.error || 'Failed to create game');
        return;
      }

      // Then load the game
      const loadResult = await commandBus.current.execute({
        type: 'LoadGameCommand',
        gameId: createResult.gameId,
        romFile,
        biosFile: biosFileValue,
        source: 'file',
        emulatorId: emulator.id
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

      // First create the game
      const createResult = await commandBus.current.execute({
        type: 'CreateGameCommand',
        name: romUrl.split('/').pop()?.replace('.gba', '') || 'Game',
        romFile,
        biosFile
      }) as any;

      if (!createResult.success) {
        setError(createResult.error || 'Failed to create game');
        return;
      }

      // Then load the game
      const loadResult = await commandBus.current.execute({
        type: 'LoadGameCommand',
        gameId: createResult.gameId,
        romFile,
        biosFile,
        source: 'url',
        url: romUrl,
        emulatorId: emulator.id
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
      type: 'PAUSE_EMULATOR'
    }) as any;

    if (!result.success) {
      setError(result.error || 'Failed to pause game');
    }
  };

  const resumeGame = async () => {
    if (!emulator) return;
    
    const result = await commandBus.current.execute({
      type: 'START_EMULATOR'
    }) as any;

    if (!result.success) {
      setError(result.error || 'Failed to resume game');
    }
  };

  const resetGame = async () => {
    if (!emulator) return;
    
    const result = await commandBus.current.execute({
      type: 'RESET_EMULATOR'
    }) as any;

    if (!result.success) {
      setError(result.error || 'Failed to reset game');
    }
  };

  const toggleFullscreen = async () => {
    if (!emulator) return;
    
    const result = await commandBus.current.execute({
      type: 'TOGGLE_FULLSCREEN'
    }) as any;

    if (!result.success) {
      setError(result.error || 'Failed to toggle fullscreen');
    }
  };

  const saveGameState = async (): Promise<ArrayBuffer | null> => {
    if (!emulator) return null;
    
    const result = await commandBus.current.execute({
      type: 'SAVE_STATE'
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
      type: 'LOAD_STATE',
      data: saveData
    }) as any;

    if (!result.success) {
      setError(result.error || 'Failed to load game state');
    }
  };

  const getGBAInstance = () => {
    if (!emulator) return null;
    return emulatorService.current.getGBAInstance(emulator);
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
    getGBAInstance,
    setCanvas
  } as UseEmulatorResult & { setCanvas: (canvas: HTMLCanvasElement) => void };
}
