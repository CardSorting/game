'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { EmulatorCanvas } from './EmulatorCanvas';
import { MobileControls } from './MobileControls';
import { DesktopControls } from './DesktopControls';
import { LoadingSpinner } from './LoadingSpinner';
import { ErrorDisplay } from './ErrorDisplay';
import { useDeviceDetection } from '../hooks/useDeviceDetection';
import { useFullscreen } from '../hooks/useFullscreen';
import { useEmulatorState } from '../hooks/useEmulatorState';

interface GBAEmulatorContainerProps {
  romUrl?: string;
  biosUrl?: string;
  width?: number;
  height?: number;
  autoLoad?: boolean;
}

export const GBAEmulatorContainer: React.FC<GBAEmulatorContainerProps> = ({
  romUrl = '/pokemon-unbound.gba',
  biosUrl = '/gbajs/resources/bios.bin',
  width = 240,
  height = 160,
  autoLoad = true
}) => {
  const { 
    emulatorState, 
    loadGameFromUrl, 
    loadGameFromFile, 
    initializeWithCanvas,
    handleCommand 
  } = useEmulatorState();

  const { isMobile, orientation } = useDeviceDetection();
  const { isFullscreen, toggleFullscreen } = useFullscreen();
  const [gameLoaded, setGameLoaded] = useState(false);

  // Auto-load game on mount
  useEffect(() => {
    if (autoLoad && romUrl && !gameLoaded && emulatorState.isInitialized) {
      loadGameFromUrl(romUrl, biosUrl)
        .then(() => setGameLoaded(true))
        .catch(console.error);
    }
  }, [autoLoad, romUrl, biosUrl, gameLoaded, emulatorState.isInitialized, loadGameFromUrl]);

  const handleCanvasReady = useCallback((canvas: HTMLCanvasElement | null) => {
    if (canvas) {
      initializeWithCanvas(canvas);
    }
  }, [initializeWithCanvas]);

  const handleFileUpload = (file: File) => {
    loadGameFromFile(file)
      .then(() => setGameLoaded(true))
      .catch(console.error);
  };

  if (emulatorState.error) {
    return (
      <ErrorDisplay
        error={emulatorState.error}
        onRetry={() => window.location.reload()}
        onLoadManually={() => {/* TODO: Implement file picker */}}
      />
    );
  }

  if (!emulatorState.isInitialized) {
    return <LoadingSpinner message="Preparing your gaming experience..." />;
  }

  return (
    <div className={`w-full mx-auto transition-all duration-300 ${
      isFullscreen ? 'fixed inset-0 z-50' : isMobile ? 'max-w-none px-2' : 'max-w-2xl'
    }`}>
      <div className={`relative transition-all duration-500 ${
        isFullscreen 
          ? 'fixed inset-0 z-50 bg-gradient-to-br from-gray-900 via-black to-gray-900' 
          : 'bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 rounded-2xl'
      } ${isMobile && !isFullscreen ? 'min-h-screen' : ''}`}>
        
        {/* Emulator Canvas */}
        <EmulatorCanvas
          width={width}
          height={height}
          onCanvasReady={handleCanvasReady}
          isFullscreen={isFullscreen}
        />

        {/* Controls based on device type */}
        {isMobile ? (
          <MobileControls
            isFullscreen={isFullscreen}
            orientation={orientation}
            onToggleFullscreen={toggleFullscreen}
            onFileUpload={handleFileUpload}
            gameLoaded={gameLoaded}
            onCommand={handleCommand}
          />
        ) : (
          <DesktopControls
            isFullscreen={isFullscreen}
            onToggleFullscreen={toggleFullscreen}
            onFileUpload={handleFileUpload}
            gameLoaded={gameLoaded}
            onCommand={handleCommand}
          />
        )}
      </div>
    </div>
  );
};
