'use client';

import React, { useRef, useCallback, useState, useEffect } from 'react';
import { useEmulator } from '../hooks/useEmulator';
import { EmulatorCanvas, EmulatorCanvasRef } from './EmulatorCanvas';
import { SplitscreenContainer } from './SplitscreenContainer';
import { SplitscreenErrorBoundary } from './SplitscreenErrorBoundary';
import { LoadingSpinner } from './LoadingSpinner';
import { ErrorDisplay } from './ErrorDisplay';

interface ModernGBAEmulatorProps {
  romUrl?: string;
  biosUrl?: string;
  width?: number;
  height?: number;
  autoLoad?: boolean;
  enableSplitscreen?: boolean;
}

export const ModernGBAEmulator: React.FC<ModernGBAEmulatorProps> = ({
  romUrl = '/pokemon-unbound.gba',
  biosUrl = '/gbajs/resources/bios.bin',
  width = 240,
  height = 160,
  autoLoad = true,
  enableSplitscreen = true
}) => {
  const canvasRef = useRef<EmulatorCanvasRef | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasSetRef = useRef<boolean>(false);
  
  // Original emulator state
  const [gameLoaded, setGameLoaded] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [pressedButtons, setPressedButtons] = useState<Set<string>>(new Set());
  const [hapticEnabled, setHapticEnabled] = useState(true);
  const [isDragOver, setIsDragOver] = useState(false);

  const {
    emulator,
    currentGame,
    isLoaded,
    isInitialized,
    error,
    loadGame,
    loadGameFromUrl,
    initializeWithCanvas,
    canvasState,
    emulatorCanvasState,
    getGBAInstance
  } = useEmulator() as any;

  // Handle canvas ready callback
  const handleCanvasReady = useCallback((canvas: HTMLCanvasElement | null) => {
    console.log('handleCanvasReady called:', { 
      canvas: !!canvas, 
      isInitialized, 
      canvasReady: canvasState.isReady,
      emulatorCanvasBound: emulatorCanvasState.isBound,
      canvasSet: canvasSetRef.current 
    });
    
    if (isInitialized && canvas && !emulatorCanvasState.isBound && !canvasSetRef.current) {
      canvasSetRef.current = true;
      initializeWithCanvas(canvas);
    }
  }, [isInitialized, canvasState.isReady, emulatorCanvasState.isBound, initializeWithCanvas]);

  // Auto-load game
  useEffect(() => {
    if (isLoaded && romUrl && autoLoad && !gameLoaded) {
      loadGameFromUrl(romUrl, biosUrl)
        .then(() => setGameLoaded(true))
        .catch(console.error);
    }
  }, [isLoaded, romUrl, biosUrl, autoLoad, gameLoaded, loadGameFromUrl]);

  // Update game loaded state
  useEffect(() => {
    if (currentGame) {
      setGameLoaded(true);
    }
  }, [currentGame]);

  // Reset canvas flag when emulator canvas state changes
  useEffect(() => {
    if (!isInitialized || !emulator || !emulatorCanvasState.isBound) {
      canvasSetRef.current = false;
    }
  }, [isInitialized, emulator, emulatorCanvasState.isBound]);

  // Listen for fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('msfullscreenchange', handleFullscreenChange);
    
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('msfullscreenchange', handleFullscreenChange);
    };
  }, []);

  // File handling
  const handleFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      loadGame(file)
        .then(() => setGameLoaded(true))
        .catch(console.error);
    }
  }, [loadGame]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    const gbaFile = files.find(file => file.name.toLowerCase().endsWith('.gba'));
    
    if (gbaFile) {
      loadGame(gbaFile)
        .then(() => setGameLoaded(true))
        .catch(console.error);
    }
  }, [loadGame]);

  // Canvas touch handling
  const handleCanvasTouch = useCallback((e: React.TouchEvent) => {
    e.preventDefault();
    
    if (e.touches.length === 2) {
      // Two-finger tap for fullscreen
      handleToggleFullscreen();
      if (hapticEnabled && 'vibrate' in navigator) {
        navigator.vibrate([50, 50, 50]);
      }
    }
  }, [hapticEnabled]);

  // Button handling
  const handleButtonPress = useCallback((button: string) => {
    const gbaInstance = getGBAInstance();
    if (!gbaInstance?.keypad) return;

    const keypad = gbaInstance.keypad;
    const buttonMap: { [key: string]: number } = {
      'UP': 0x40,
      'DOWN': 0x80,
      'LEFT': 0x20,
      'RIGHT': 0x10,
      'A': 0x01,
      'B': 0x02,
      'X': 0x01,
      'Y': 0x02,
      'START': 0x08,
      'SELECT': 0x04,
      'L': 0x200,
      'R': 0x100
    };

    if (buttonMap[button]) {
      keypad.currentDown |= buttonMap[button];
      setPressedButtons(prev => new Set(prev).add(button));
      
      if (hapticEnabled && 'vibrate' in navigator) {
        const intensity = ['A', 'B', 'START', 'SELECT'].includes(button) ? 30 : 20;
        navigator.vibrate(intensity);
      }
    }
  }, [getGBAInstance, hapticEnabled]);

  const handleButtonRelease = useCallback((button: string) => {
    const gbaInstance = getGBAInstance();
    if (!gbaInstance?.keypad) return;

    const keypad = gbaInstance.keypad;
    const buttonMap: { [key: string]: number } = {
      'UP': 0x40,
      'DOWN': 0x80,
      'LEFT': 0x20,
      'RIGHT': 0x10,
      'A': 0x01,
      'B': 0x02,
      'X': 0x01,
      'Y': 0x02,
      'START': 0x08,
      'SELECT': 0x04,
      'L': 0x200,
      'R': 0x100
    };

    if (buttonMap[button]) {
      keypad.currentDown &= ~buttonMap[button];
      setPressedButtons(prev => {
        const newSet = new Set(prev);
        newSet.delete(button);
        return newSet;
      });
    }
  }, [getGBAInstance]);

  // Fullscreen handling
  const handleToggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        const element = document.documentElement;
        if (element.requestFullscreen) {
          await element.requestFullscreen();
        } else if ((element as any).webkitRequestFullscreen) {
          await (element as any).webkitRequestFullscreen();
        } else if ((element as any).msRequestFullscreen) {
          await (element as any).msRequestFullscreen();
        }
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if ((document as any).webkitExitFullscreen) {
          await (document as any).webkitExitFullscreen();
        } else if ((document as any).msExitFullscreen) {
          await (document as any).msExitFullscreen();
        }
      }
    } catch (error) {
      console.error('Fullscreen toggle failed:', error);
    }
  }, []);

  // Audio handling
  const handleEnableAudio = useCallback(async () => {
    try {
      if (window.AudioContext) {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        if (audioContext.state === 'suspended') {
          await audioContext.resume();
          setAudioEnabled(true);
        } else {
          setAudioEnabled(true);
        }
      }
    } catch (error) {
      console.error('Failed to enable audio:', error);
    }
  }, []);

  // Error handling
  const handleError = useCallback((error: Error) => {
    console.error('Emulator error:', error);
  }, []);

  // Render error state
  if (error || emulatorCanvasState.error) {
    const displayError = error || emulatorCanvasState.error;
    return (
      <ErrorDisplay
        error={displayError}
        onRetry={() => window.location.reload()}
        onLoadManually={() => fileInputRef.current?.click()}
      />
    );
  }

  // Render loading state
  if (!isInitialized) {
    return <LoadingSpinner message="Initializing emulator..." />;
  }

  // Determine container classes
  const containerClasses = `w-full mx-auto transition-all duration-300 ${
    isFullscreen ? 'fixed inset-0 z-50' : 'max-w-4xl'
  }`;

  const mainClasses = `relative transition-all duration-500 ${
    isFullscreen 
      ? 'fixed inset-0 z-50 bg-gradient-to-br from-gray-900 via-black to-gray-900' 
      : 'bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 rounded-2xl'
  }`;

  return (
    <SplitscreenErrorBoundary onError={handleError}>
      <div className={containerClasses}>
        <div 
          className={mainClasses}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          {/* Drag overlay */}
          {isDragOver && (
            <div className="absolute inset-0 z-40 bg-purple-500/20 backdrop-blur-sm border-4 border-dashed border-purple-400 rounded-3xl flex items-center justify-center">
              <div className="text-center text-white">
                <div className="w-20 h-20 mx-auto mb-4 bg-purple-500 rounded-full flex items-center justify-center animate-pulse">
                  <svg className="w-10 h-10" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" clipRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold mb-2">Drop your ROM here</h3>
                <p className="text-purple-100">Release to load your game</p>
              </div>
            </div>
          )}

          {/* Main content */}
          <div className="h-full">
            {enableSplitscreen && isFullscreen ? (
              <SplitscreenContainer
                canvasRef={canvasRef}
                canvasWidth={width}
                canvasHeight={height}
                onCanvasTouch={handleCanvasTouch}
                onButtonPress={handleButtonPress}
                onButtonRelease={handleButtonRelease}
                pressedButtons={pressedButtons}
                gameLoaded={gameLoaded}
                isFullscreen={isFullscreen}
                onToggleFullscreen={handleToggleFullscreen}
                onCanvasReady={handleCanvasReady}
                className="h-full"
              />
            ) : (
              <div className="h-full flex flex-col items-center justify-center p-8">
                <div className="text-center mb-8">
                  <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">
                    GBA Emulator
                  </h1>
                  <p className="text-gray-600 dark:text-gray-300">
                    {gameLoaded ? 'Game loaded and ready to play' : 'Load a ROM to start playing'}
                  </p>
                </div>

                <div className="relative">
                  <div className="bg-gray-800 rounded-2xl p-6 shadow-2xl">
                    <div className="bg-black rounded-lg p-4 mb-4">
                      <div className="w-full h-full flex items-center justify-center">
                        <div className="w-80 h-52 bg-gray-900 rounded-lg flex items-center justify-center">
                          <EmulatorCanvas
                            ref={canvasRef}
                            width={width}
                            height={height}
                            isFullscreen={false}
                            onTouch={handleCanvasTouch}
                            onCanvasReady={handleCanvasReady}
                            className="w-full h-full"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-center space-x-4">
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                      >
                        Load ROM
                      </button>
                      
                      {!audioEnabled && (
                        <button
                          onClick={handleEnableAudio}
                          className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                        >
                          Enable Audio
                        </button>
                      )}
                      
                      <button
                        onClick={handleToggleFullscreen}
                        className="bg-purple-500 hover:bg-purple-600 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                      >
                        {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".gba"
            onChange={handleFileUpload}
            className="hidden"
          />
        </div>
      </div>
    </SplitscreenErrorBoundary>
  );
};
