'use client';

import { useState, useRef, useCallback } from 'react';

export interface CanvasState {
  element: HTMLCanvasElement | null;
  isReady: boolean;
  isAttached: boolean;
}

export interface UseCanvasResult {
  canvasState: CanvasState;
  setCanvas: (canvas: HTMLCanvasElement) => void;
  resetCanvas: () => void;
  getCanvas: () => HTMLCanvasElement | null;
}

export function useCanvas(): UseCanvasResult {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [canvasState, setCanvasState] = useState<CanvasState>({
    element: null,
    isReady: false,
    isAttached: false
  });

  const setCanvas = useCallback((canvas: HTMLCanvasElement) => {
    console.log('useCanvas: Setting canvas element');
    
    // Prevent duplicate canvas setting
    if (canvasRef.current === canvas) {
      console.log('useCanvas: Canvas already set to this element');
      return;
    }

    canvasRef.current = canvas;
    setCanvasState({
      element: canvas,
      isReady: true,
      isAttached: false
    });
  }, []);

  const resetCanvas = useCallback(() => {
    console.log('useCanvas: Resetting canvas');
    canvasRef.current = null;
    setCanvasState({
      element: null,
      isReady: false,
      isAttached: false
    });
  }, []);

  const getCanvas = useCallback(() => {
    return canvasRef.current;
  }, []);

  return {
    canvasState,
    setCanvas,
    resetCanvas,
    getCanvas
  };
}