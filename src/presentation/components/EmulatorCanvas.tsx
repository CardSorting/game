'use client';

import React, { useRef, useEffect, forwardRef, useImperativeHandle } from 'react';

interface EmulatorCanvasProps {
  width?: number;
  height?: number;
  isFullscreen?: boolean;
  onTouch?: (e: React.TouchEvent) => void;
  className?: string;
}

export interface EmulatorCanvasRef {
  getCanvas: () => HTMLCanvasElement | null;
}

export const EmulatorCanvas = forwardRef<EmulatorCanvasRef, EmulatorCanvasProps>(
  ({ width = 240, height = 160, isFullscreen = false, onTouch, className = '' }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useImperativeHandle(ref, () => ({
      getCanvas: () => canvasRef.current
    }));

    const canvasStyle: React.CSSProperties = {
      imageRendering: 'pixelated',
      width: isFullscreen ? 'min(80vw, 80vh * 1.5)' : 'min(100%, 480px)',
      height: isFullscreen ? 'min(80vh, 80vw / 1.5)' : 'min(100%, 320px)',
      aspectRatio: '3/2'
    };

    return (
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className={`block touch-none select-none ${className}`}
        onTouchStart={onTouch}
        style={canvasStyle}
      />
    );
  }
);

EmulatorCanvas.displayName = 'EmulatorCanvas';