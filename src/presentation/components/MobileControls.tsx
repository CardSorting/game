'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameBoyLayout } from './GameBoyLayout';
import { TouchControls } from './TouchControls';
import { FileUploadButton } from './FileUploadButton';
import { ControlButtons } from './ControlButtons';

interface MobileControlsProps {
  isFullscreen: boolean;
  orientation: 'portrait' | 'landscape';
  onToggleFullscreen: () => void;
  onFileUpload: (file: File) => void;
  gameLoaded: boolean;
  onCommand: (command: any) => void;
}

export const MobileControls: React.FC<MobileControlsProps> = ({
  isFullscreen,
  orientation,
  onToggleFullscreen,
  onFileUpload,
  gameLoaded,
  onCommand
}) => {
  const [controlsVisible, setControlsVisible] = useState(true);
  const [lastInteraction, setLastInteraction] = useState(Date.now());
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!gameLoaded) return;
    
    const hideTimer = setTimeout(() => {
      if (Date.now() - lastInteraction > 5000) {
        setControlsVisible(false);
      }
    }, 5000);
    
    return () => clearTimeout(hideTimer);
  }, [lastInteraction, gameLoaded]);

  const handleVisibility = useCallback(() => {
    setLastInteraction(Date.now());
    setControlsVisible(true);
  }, []);

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onFileUpload(file);
    }
  };

  if (isFullscreen) {
    return (
      <div className="h-screen flex flex-col">
        <div className="flex-1" />
        <div className="bg-gray-900 p-4">
          <TouchControls onCommand={onCommand} />
          <div className="flex justify-center mt-4">
            <button
              onClick={onToggleFullscreen}
              className="px-4 py-2 bg-red-500 text-white rounded-lg"
            >
              Exit Fullscreen
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <GameBoyLayout
      orientation={orientation}
      controlsVisible={controlsVisible}
      onVisibilityChange={handleVisibility}
    >
      <div className="flex flex-col items-center space-y-4">
        <FileUploadButton onClick={handleFileSelect} />
        <ControlButtons onCommand={onCommand} />
        <button
          onClick={onToggleFullscreen}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg"
        >
          Fullscreen
        </button>
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept=".gba"
        onChange={handleFileChange}
        className="hidden"
      />
    </GameBoyLayout>
  );
};
