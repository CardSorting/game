'use client';

import { useState, useCallback, useMemo } from 'react';
import { useEmulator } from './useEmulator';
import { EmulatorState as DomainEmulatorState } from '../../domain/entities/Emulator';
import { EmulatorControlCommand } from '../../application/commands/EmulatorControlCommand';

export const useEmulatorState = () => {
  const {
    emulator,
    currentGame,
    isLoaded,
    isInitialized,
    error,
    loadGame,
    loadGameFromUrl,
    initializeWithCanvas,
    pauseGame,
    resumeGame,
    resetGame,
    toggleFullscreen,
  } = useEmulator();

  const emulatorState: DomainEmulatorState = useMemo(() => ({
    isInitialized,
    isLoaded,
    currentGame,
    error,
    audioEnabled: emulator ? emulator.getState().audioEnabled : false,
    isRunning: emulator ? emulator.getState().isRunning : false,
    isFullscreen: emulator ? emulator.getState().isFullscreen : false,
    canvas: emulator ? emulator.getState().canvas : null,
  }), [isInitialized, isLoaded, currentGame, error, emulator]);

  const handleCommand = useCallback((command: EmulatorControlCommand) => {
    switch (command.type) {
      case 'START_EMULATOR':
        resumeGame();
        break;
      case 'PAUSE_EMULATOR':
        pauseGame();
        break;
      case 'RESET_EMULATOR':
        resetGame();
        break;
      case 'TOGGLE_FULLSCREEN':
        toggleFullscreen();
        break;
    }
  }, [resumeGame, pauseGame, resetGame, toggleFullscreen]);

  const loadGameFromFile = useCallback(async (file: File) => {
    await loadGame(file);
  }, [loadGame]);

  return {
    emulatorState,
    loadGameFromUrl,
    loadGameFromFile,
    initializeWithCanvas,
    handleCommand,
  };
};
