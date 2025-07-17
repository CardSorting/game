'use client';

import { useState, useCallback } from 'react';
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
    setCanvas,
    pauseGame,
    resumeGame,
    resetGame,
    toggleFullscreen,
  } = useEmulator();

  const emulatorState: DomainEmulatorState = {
    isInitialized,
    isLoaded,
    currentGame,
    error,
    audioEnabled: emulator ? emulator.getState().audioEnabled : false,
    isRunning: emulator ? emulator.getState().isRunning : false,
    isFullscreen: emulator ? emulator.getState().isFullscreen : false,
    canvas: emulator ? emulator.getState().canvas : null,
  };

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
    setCanvas,
    handleCommand,
  };
};
