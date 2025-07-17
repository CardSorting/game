'use client';

import React from 'react';

interface EmulatorControlsProps {
  isVisible: boolean;
  isFullscreen: boolean;
  isPaused: boolean;
  onPause: () => void;
  onResume: () => void;
  onReset: () => void;
  onToggleFullscreen: () => void;
}

export const EmulatorControls: React.FC<EmulatorControlsProps> = ({
  isVisible,
  isFullscreen,
  isPaused,
  onPause,
  onResume,
  onReset,
  onToggleFullscreen
}) => {
  if (!isVisible) return null;

  const handlePlayPause = () => {
    if (isPaused) {
      onResume();
    } else {
      onPause();
    }
  };

  return (
    <div className={`absolute ${isFullscreen ? 'bottom-8 left-1/2 transform -translate-x-1/2' : 'bottom-4 right-4'} transition-all duration-300`}>
      <div className="flex items-center space-x-2 bg-black/80 backdrop-blur-md rounded-full p-2 shadow-xl border border-gray-600">
        <button
          onClick={handlePlayPause}
          className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-full flex items-center justify-center transition-all duration-200 transform hover:scale-110 active:scale-95"
          title={isPaused ? 'Resume' : 'Pause'}
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            {isPaused ? (
              <path fillRule="evenodd" clipRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" />
            ) : (
              <path fillRule="evenodd" clipRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" />
            )}
          </svg>
        </button>
        
        <button
          onClick={onReset}
          className="w-12 h-12 bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white rounded-full flex items-center justify-center transition-all duration-200 transform hover:scale-110 active:scale-95"
          title="Reset"
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" clipRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" />
          </svg>
        </button>

        <button
          onClick={onToggleFullscreen}
          className="w-12 h-12 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white rounded-full flex items-center justify-center transition-all duration-200 transform hover:scale-110 active:scale-95"
          title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            {isFullscreen ? (
              <path fillRule="evenodd" clipRule="evenodd" d="M3 4a1 1 0 011-1h4a1 1 0 010 2H6.414l2.293 2.293a1 1 0 11-1.414 1.414L5 6.414V8a1 1 0 01-2 0V4zm9 1a1 1 0 010-2h4a1 1 0 011 1v4a1 1 0 01-2 0V6.414l-2.293 2.293a1 1 0 11-1.414-1.414L13.586 5H12zm-9 7a1 1 0 012 0v1.586l2.293-2.293a1 1 0 111.414 1.414L6.414 15H8a1 1 0 010 2H4a1 1 0 01-1-1v-4zm13-1a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 010-2h1.586l-2.293-2.293a1 1 0 111.414-1.414L15 13.586V12a1 1 0 011-1z" />
            ) : (
              <path fillRule="evenodd" clipRule="evenodd" d="M3 4a1 1 0 000 2h1.586L2.293 8.293a1 1 0 101.414 1.414L6 7.414V9a1 1 0 102 0V5a1 1 0 00-1-1H3zm12 0a1 1 0 00-1 1v4a1 1 0 002 0V7.414l2.293 2.293a1 1 0 001.414-1.414L16.414 6H18a1 1 0 000-2h-3zm-12 8a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 000-2H5.414l2.293-2.293a1 1 0 00-1.414-1.414L4 14.586V13a1 1 0 00-1-1zm12 0a1 1 0 011 1v1.586l-2.293-2.293a1 1 0 00-1.414 1.414L16.586 15H15a1 1 0 000 2h4a1 1 0 001-1v-4a1 1 0 00-1-1z" />
            )}
          </svg>
        </button>
      </div>
    </div>
  );
};