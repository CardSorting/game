'use client';

import React, { useRef } from 'react';
import { FileUploadButton } from './FileUploadButton';
import { ControlButtons } from './ControlButtons';

interface DesktopControlsProps {
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onFileUpload: (file: File) => void;
  gameLoaded: boolean;
  onCommand: (command: any) => void;
}

export const DesktopControls: React.FC<DesktopControlsProps> = ({
  isFullscreen,
  onToggleFullscreen,
  onFileUpload,
  gameLoaded,
  onCommand
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onFileUpload(file);
    }
  };

  return (
    <div className="flex flex-col items-center space-y-4 mt-4">
      <div className="flex space-x-4">
        <FileUploadButton onClick={handleFileSelect} />
        <button
          onClick={onToggleFullscreen}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
        </button>
      </div>

      {gameLoaded && (
        <ControlButtons onCommand={onCommand} />
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept=".gba"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
};
