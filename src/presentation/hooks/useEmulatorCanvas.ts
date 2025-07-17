'use client';

import { useState, useCallback, useRef } from 'react';
import { Emulator } from '../../domain/entities/Emulator';
import { EmulatorService } from '../../domain/services/EmulatorService';
import { EmulatorRepository } from '../../domain/repositories/EmulatorRepository';
import { serviceRegistry } from '../../infrastructure/di';

export interface EmulatorCanvasState {
  isBinding: boolean;
  isBound: boolean;
  error: string | null;
}

export interface UseEmulatorCanvasResult {
  canvasState: EmulatorCanvasState;
  bindCanvasToEmulator: (emulator: Emulator, canvas: HTMLCanvasElement) => Promise<void>;
  resetBinding: () => void;
}

export function useEmulatorCanvas(): UseEmulatorCanvasResult {
  const [canvasState, setCanvasState] = useState<EmulatorCanvasState>({
    isBinding: false,
    isBound: false,
    error: null
  });

  const emulatorService = useRef<EmulatorService>(serviceRegistry.resolve(EmulatorService));
  const emulatorRepository = useRef<EmulatorRepository>(serviceRegistry.resolve('EmulatorRepository'));

  const bindCanvasToEmulator = useCallback(async (emulator: Emulator, canvas: HTMLCanvasElement) => {
    console.log('useEmulatorCanvas: Binding canvas to emulator');

    setCanvasState(prev => {
      // Prevent multiple simultaneous bindings
      if (prev.isBinding) {
        console.log('useEmulatorCanvas: Canvas binding already in progress');
        return prev;
      }

      // Prevent rebinding to same canvas
      if (prev.isBound) {
        console.log('useEmulatorCanvas: Canvas already bound to emulator');
        return prev;
      }

      return {
        ...prev,
        isBinding: true,
        error: null
      };
    });

    try {
      console.log('useEmulatorCanvas: Calling emulatorService.initializeEmulator');
      const service = emulatorService.current as any;
      
      if (service.initializeEmulator) {
        await service.initializeEmulator(emulator, canvas);
        
        // Update emulator in repository after canvas binding
        await emulatorRepository.current.save(emulator);
        
        setCanvasState(prev => ({
          ...prev,
          isBinding: false,
          isBound: true
        }));
        
        console.log('useEmulatorCanvas: Canvas successfully bound to emulator');
      } else {
        throw new Error('EmulatorService.initializeEmulator method not found');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to bind canvas to emulator';
      console.error('useEmulatorCanvas: Canvas binding failed:', errorMessage);
      
      setCanvasState(prev => ({
        ...prev,
        isBinding: false,
        error: errorMessage
      }));
    }
  }, []);

  const resetBinding = useCallback(() => {
    console.log('useEmulatorCanvas: Resetting canvas binding');
    setCanvasState({
      isBinding: false,
      isBound: false,
      error: null
    });
  }, []);

  return {
    canvasState,
    bindCanvasToEmulator,
    resetBinding
  };
}