'use client';

import React, { useRef, useEffect, useState } from 'react';
import { useEmulator } from '../hooks/useEmulator';
import { EmulatorCanvas, EmulatorCanvasRef } from './EmulatorCanvas';
import { EmulatorControls } from './EmulatorControls';
import { LoadingSpinner } from './LoadingSpinner';
import { ErrorDisplay } from './ErrorDisplay';

interface GBAEmulatorProps {
  romUrl?: string;
  biosUrl?: string;
  width?: number;
  height?: number;
  autoLoad?: boolean;
}

export const GBAEmulator: React.FC<GBAEmulatorProps> = ({
  romUrl = '/pokemon-unbound.gba',
  biosUrl = '/gbajs/resources/bios.bin',
  width = 240,
  height = 160,
  autoLoad = true
}) => {
  const canvasRef = useRef<EmulatorCanvasRef>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showControls, setShowControls] = useState(true);
  const [isDragOver, setIsDragOver] = useState(false);
  const [gameLoaded, setGameLoaded] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);

  const {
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
    setCanvas
  } = useEmulator() as any;

  useEffect(() => {
    console.log('Canvas effect triggered:', { isInitialized, canvasRef: canvasRef.current, isLoaded });
    if (isInitialized && canvasRef.current && !isLoaded) {
      const canvas = canvasRef.current.getCanvas();
      console.log('Canvas element:', canvas);
      if (canvas) {
        console.log('Calling setCanvas with canvas element');
        setCanvas(canvas);
      } else {
        console.log('Canvas element is null');
      }
    }
  }, [isInitialized, isLoaded]);

  useEffect(() => {
    if (isLoaded && romUrl && autoLoad && !gameLoaded) {
      loadGameFromUrl(romUrl, biosUrl)
        .then(() => setGameLoaded(true))
        .catch(console.error);
    }
  }, [isLoaded, romUrl, biosUrl, autoLoad, gameLoaded]);

  useEffect(() => {
    if (currentGame) {
      setGameLoaded(true);
    }
  }, [currentGame]);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      loadGame(file)
        .then(() => setGameLoaded(true))
        .catch(console.error);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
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
  };

  const handleControlsVisibility = () => {
    if (gameLoaded) {
      setShowControls(!showControls);
      setTimeout(() => setShowControls(true), 3000);
    }
  };

  const handleCanvasTouch = (e: React.TouchEvent) => {
    e.preventDefault();
    if (e.touches.length === 2) {
      handleToggleFullscreen();
    } else if (e.touches.length === 1) {
      handleControlsVisibility();
    }
  };

  const handleToggleFullscreen = async () => {
    try {
      await toggleFullscreen();
      setIsFullscreen(emulator?.isFullscreen || false);
    } catch (error) {
      console.error('Fullscreen toggle failed:', error);
    }
  };

  const handleEnableAudio = async () => {
    try {
      if (window.AudioContext) {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        if (audioContext.state === 'suspended') {
          await audioContext.resume();
          setAudioEnabled(true);
          console.log('Audio enabled successfully');
        } else {
          setAudioEnabled(true);
        }
      }
    } catch (error) {
      console.error('Failed to enable audio:', error);
    }
  };

  if (error) {
    return (
      <ErrorDisplay
        error={error}
        onRetry={() => window.location.reload()}
        onLoadManually={() => fileInputRef.current?.click()}
      />
    );
  }

  if (!isInitialized) {
    console.log('Component state:', { isLoaded, isInitialized, error });
    return <LoadingSpinner message="Preparing your gaming experience..." />;
  }

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div 
        className={`relative transition-all duration-500 ${
          isFullscreen ? 'fixed inset-0 z-50 bg-black' : 'rounded-2xl overflow-hidden'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {/* Drag overlay */}
        {isDragOver && (
          <div className="absolute inset-0 z-40 bg-blue-500/20 backdrop-blur-sm border-4 border-dashed border-blue-400 rounded-2xl flex items-center justify-center">
            <div className="text-center text-white">
              <div className="w-20 h-20 mx-auto mb-4 bg-blue-500 rounded-full flex items-center justify-center animate-pulse">
                <svg className="w-10 h-10" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" clipRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold mb-2">Drop your ROM here</h3>
              <p className="text-blue-100">Release to load your game</p>
            </div>
          </div>
        )}

        {/* Game display container */}
        <div className={`relative bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 ${
          isFullscreen ? '' : 'rounded-2xl border-4 border-gray-700 shadow-2xl'
        }`}>
          <div className={`relative ${isFullscreen ? 'h-screen flex items-center justify-center' : 'p-4 sm:p-6'}`}>
            <div className="relative bg-black rounded-lg overflow-hidden shadow-inner">
              <EmulatorCanvas
                ref={canvasRef}
                width={width}
                height={height}
                isFullscreen={isFullscreen}
                onTouch={handleCanvasTouch}
              />
              
              {/* Loading overlay while canvas is being initialized */}
              {!isLoaded && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/75 backdrop-blur-sm">
                  <LoadingSpinner message="Initializing emulator..." />
                </div>
              )}
              
              {/* Power LED indicator */}
              <div className="absolute top-2 right-2 flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${gameLoaded ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`}></div>
                <span className="text-xs text-gray-400 font-mono">{gameLoaded ? 'ON' : 'OFF'}</span>
              </div>

              {/* Game placeholder */}
              {!gameLoaded && (
                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-gray-900/95 via-blue-900/90 to-purple-900/95 backdrop-blur-sm">
                  <div className="text-center text-white space-y-6 p-8 max-w-sm">
                    <div className="relative">
                      <div className="w-24 h-24 mx-auto bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-2xl transform rotate-3 hover:rotate-0 transition-transform duration-300">
                        <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" clipRule="evenodd" d="M3 5a2 2 0 012-2h10a2 2 0 012 2v8a2 2 0 01-2 2h-2.22l.123.489.804.804A1 1 0 0113 18H7a1 1 0 01-.707-1.707l.804-.804L7.22 15H5a2 2 0 01-2-2V5zm5.771 7H5V5h10v7H8.771z" />
                        </svg>
                      </div>
                      <div className="absolute -top-1 -right-1 w-6 h-6 bg-green-400 rounded-full flex items-center justify-center animate-bounce">
                        <span className="text-green-800 text-xs font-bold">+</span>
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="text-2xl font-bold mb-3 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                        Ready to Play
                      </h3>
                      <p className="text-gray-300 text-sm leading-relaxed">
                        Drop a ROM file or click to load manually
                      </p>
                    </div>

                    <div className="space-y-3">
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold py-4 px-8 rounded-xl shadow-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-200"
                      >
                        Load ROM File
                      </button>
                      
                      {!audioEnabled && (
                        <button
                          onClick={handleEnableAudio}
                          className="bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold py-3 px-6 rounded-xl shadow-lg hover:from-green-600 hover:to-green-700 transition-all duration-200 text-sm"
                        >
                          🔊 Enable Audio
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Controls */}
              {gameLoaded && (
                <EmulatorControls
                  isVisible={showControls}
                  isFullscreen={isFullscreen}
                  isPaused={emulator?.isPaused || false}
                  onPause={pauseGame}
                  onResume={resumeGame}
                  onReset={resetGame}
                  onToggleFullscreen={handleToggleFullscreen}
                />
              )}
            </div>
          </div>
        </div>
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
  );
};
