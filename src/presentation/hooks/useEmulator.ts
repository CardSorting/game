'use client';

import { useState, useEffect, useRef } from 'react';
import { serviceRegistry } from '../../infrastructure/di';
import { Emulator, EmulatorId } from '../../domain/entities/Emulator';
import { Game, GameId } from '../../domain/entities/Game';
import { CommandBus } from '../../application/cqrs/CommandBus';
import { QueryBus } from '../../application/cqrs/QueryBus';
import { EmulatorAction } from '../../application/commands/EmulatorControlCommand';
import { EmulatorService } from '../../domain/services/EmulatorService';
import { GameService } from '../../domain/services/GameService';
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
  
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const commandBus = useRef<CommandBus>(serviceRegistry.resolve(CommandBus));
  const queryBus = useRef<QueryBus>(serviceRegistry.resolve(QueryBus));
  const emulatorService = useRef<EmulatorService>(serviceRegistry.resolve(EmulatorService));
  const gameService = useRef<GameService>(serviceRegistry.resolve(GameService));
  const fileSystemService = useRef<FileSystemService>(serviceRegistry.resolve(FileSystemService));

  useEffect(() => {
    initializeEmulator();
  }, []);

  const initializeEmulator = async () => {
    try {
      const newEmulator = emulatorService.current.createEmulator();
      setEmulator(newEmulator);
      setIsInitialized(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to initialize emulator');
    }
  };

  const setCanvas = (canvas: HTMLCanvasElement) => {
    canvasRef.current = canvas;
    if (emulator && canvas) {
      try {
        emulatorService.current.initializeEmulator(emulator, canvas);
        setIsLoaded(true);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to set canvas');
      }
    }
  };

  const loadGame = async (file: File, biosFile?: File) => {
    if (!emulator) {
      throw new Error('Emulator not initialized');
    }

    try {
      setError(null);
      
      const romFile = await fileSystemService.current.loadRomFromFile(file);
      const bios = biosFile ? await fileSystemService.current.loadBiosFromFile(biosFile) : undefined;
      
      const game = gameService.current.createGame(
        file.name.replace('.gba', ''),
        romFile,
        bios
      );

      const result = await commandBus.current.execute({
        type: 'LoadGameCommand',
        emulatorId: emulator.id,
        gameId: game.id,
        romFile: file,
        biosFile
      });

      if (result.success) {
        setCurrentGame(game);
      } else {
        setError(result.error || 'Failed to load game');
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
      
      const game = gameService.current.createGame(
        romUrl.split('/').pop()?.replace('.gba', '') || 'Game',
        romFile,
        biosFile
      );

      await emulatorService.current.loadGame(emulator, game, romFile, biosFile);
      setCurrentGame(game);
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
    });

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
    });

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
    });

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
    });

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
    });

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
    });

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