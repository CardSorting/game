'use client';

import React, { useRef, useImperativeHandle, TouchEvent, useEffect } from 'react';

export interface EmulatorCanvasRef {
  getCanvas: () => HTMLCanvasElement | null;
}

export interface EmulatorCanvasProps {
  width: number;
  height: number;
  isFullscreen: boolean;
  onTouch?: (e: TouchEvent) => void;
  onCanvasReady?: (canvas: HTMLCanvasElement | null) => void;
  className?: string;
}

export const EmulatorCanvas = React.forwardRef<EmulatorCanvasRef, EmulatorCanvasProps>(
  ({ width, height, isFullscreen, onTouch, onCanvasReady, className }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useImperativeHandle(ref, () => ({
      getCanvas: () => canvasRef.current
    }));

    useEffect(() => {
      console.log('EmulatorCanvas useEffect triggered, onCanvasReady callback changed');
      if (onCanvasReady && canvasRef.current) {
        onCanvasReady(canvasRef.current);
      }
    }, [onCanvasReady]);

    return (
      <div className={`relative ${isFullscreen ? 'w-full h-full' : ''} ${className || ''}`}>
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          className="w-full h-full object-contain"
          onTouchStart={onTouch}
          onTouchMove={onTouch}
          onTouchEnd={onTouch}
        />
      </div>
    );
  }
);

EmulatorCanvas.displayName = 'EmulatorCanvas';
