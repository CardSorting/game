'use client';

import React, { useEffect, useMemo } from 'react';
import { useSplitscreenController } from '../hooks/useSplitscreenController';
import { EmulatorCanvas, EmulatorCanvasRef } from './EmulatorCanvas';
import { SplitscreenControls } from './SplitscreenControls';
import { LoadingSpinner } from './LoadingSpinner';
import { ErrorDisplay } from './ErrorDisplay';

interface SplitscreenContainerProps {
  canvasRef?: React.RefObject<EmulatorCanvasRef | null>;
  canvasWidth?: number;
  canvasHeight?: number;
  onCanvasTouch?: (e: React.TouchEvent) => void;
  onButtonPress?: (button: string) => void;
  onButtonRelease?: (button: string) => void;
  pressedButtons?: Set<string>;
  gameLoaded?: boolean;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  onCanvasReady?: (canvas: HTMLCanvasElement | null) => void;
  className?: string;
}

export const SplitscreenContainer: React.FC<SplitscreenContainerProps> = ({
  canvasRef,
  canvasWidth = 240,
  canvasHeight = 160,
  onCanvasTouch,
  onButtonPress,
  onButtonRelease,
  pressedButtons = new Set(),
  gameLoaded = false,
  isFullscreen = false,
  onToggleFullscreen,
  onCanvasReady,
  className = ''
}) => {
  const {
    isActive,
    currentState,
    isLoading,
    error,
    deviceType,
    orientation,
    viewportDimensions,
    capabilities,
    activate,
    deactivate,
    updateLayout
  } = useSplitscreenController();

  // Auto-activate splitscreen when in mobile fullscreen
  useEffect(() => {
    if (isFullscreen && capabilities.isMobile && !isActive) {
      activate();
    } else if (!isFullscreen && isActive) {
      deactivate();
    }
  }, [isFullscreen, capabilities.isMobile, isActive, activate, deactivate]);

  // Update layout when viewport changes
  useEffect(() => {
    if (isActive) {
      updateLayout();
    }
  }, [viewportDimensions.width, viewportDimensions.height, orientation, updateLayout, isActive]);

  // Calculate styles based on current state
  const containerStyles = useMemo(() => {
    if (!isActive || !currentState) {
      return {
        container: 'flex flex-col h-full',
        canvas: 'flex-1 flex items-center justify-center',
        controls: 'flex-shrink-0'
      };
    }

    const { canvasPosition, controlsPosition } = currentState;
    
    return {
      container: 'relative h-full w-full',
      canvas: `absolute`,
      controls: `absolute`
    };
  }, [isActive, currentState]);

  const canvasStyle = useMemo(() => {
    if (!isActive || !currentState) {
      return {};
    }

    const { canvasPosition } = currentState;
    return {
      left: `${canvasPosition.x}px`,
      top: `${canvasPosition.y}px`,
      width: `${canvasPosition.width}px`,
      height: `${canvasPosition.height}px`
    };
  }, [isActive, currentState]);

  const controlsStyle = useMemo(() => {
    if (!isActive || !currentState) {
      return {};
    }

    const { controlsPosition } = currentState;
    return {
      left: `${controlsPosition.x}px`,
      top: `${controlsPosition.y}px`,
      width: `${controlsPosition.width}px`,
      height: `${controlsPosition.height}px`
    };
  }, [isActive, currentState]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner message="Preparing splitscreen layout..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <ErrorDisplay
          error={error}
          onRetry={() => window.location.reload()}
          onLoadManually={() => {}}
        />
      </div>
    );
  }

  return (
    <div className={`${containerStyles.container} ${className}`}>
      {/* Canvas Section */}
      <div 
        className={containerStyles.canvas}
        style={canvasStyle}
      >
        <div className="w-full h-full bg-black rounded-lg overflow-hidden">
          <EmulatorCanvas
            ref={canvasRef}
            width={canvasWidth}
            height={canvasHeight}
            isFullscreen={isActive}
            onTouch={onCanvasTouch}
            onCanvasReady={onCanvasReady}
            className="w-full h-full"
          />
        </div>
      </div>

      {/* Controls Section */}
      <div 
        className={containerStyles.controls}
        style={controlsStyle}
      >
        <SplitscreenControls
          onButtonPress={onButtonPress}
          onButtonRelease={onButtonRelease}
          pressedButtons={pressedButtons}
          onToggleFullscreen={onToggleFullscreen}
          isFullscreen={isFullscreen}
          gameLoaded={gameLoaded}
          orientation={orientation}
          deviceType={deviceType}
          isActive={isActive}
          currentState={currentState}
        />
      </div>

      {/* Debug Info (only in development) */}
      {process.env.NODE_ENV === 'development' && isActive && (
        <div className="fixed top-4 right-4 bg-black/80 text-white p-2 rounded text-xs font-mono z-50">
          <div>Device: {deviceType}</div>
          <div>Orientation: {orientation}</div>
          <div>Viewport: {viewportDimensions.width}×{viewportDimensions.height}</div>
          {currentState && (
            <>
              <div>Canvas: {currentState.canvasPosition.width}×{currentState.canvasPosition.height}</div>
              <div>Controls: {currentState.controlsPosition.width}×{currentState.controlsPosition.height}</div>
            </>
          )}
        </div>
      )}
    </div>
  );
};
