'use client';

import React from 'react';
import { SplitscreenState } from '../../domain/entities/SplitscreenState';
import { DeviceType } from '../../domain/services/SplitscreenLayoutService';

interface SplitscreenControlsProps {
  onButtonPress?: (button: string) => void;
  onButtonRelease?: (button: string) => void;
  pressedButtons?: Set<string>;
  onToggleFullscreen?: () => void;
  isFullscreen?: boolean;
  gameLoaded?: boolean;
  orientation: 'portrait' | 'landscape';
  deviceType: DeviceType;
  isActive: boolean;
  currentState: SplitscreenState | null;
}

export const SplitscreenControls: React.FC<SplitscreenControlsProps> = ({
  onButtonPress = () => {},
  onButtonRelease = () => {},
  pressedButtons = new Set(),
  onToggleFullscreen = () => {},
  isFullscreen = false,
  gameLoaded = false,
  orientation,
  deviceType,
  isActive,
  currentState
}) => {
  const handleButtonPress = (button: string) => {
    onButtonPress(button);
  };

  const handleButtonRelease = (button: string) => {
    onButtonRelease(button);
  };

  const getButtonClass = (button: string, baseClass: string = '') => {
    const pressed = pressedButtons.has(button);
    const pressedStyle = pressed ? 'bg-yellow-400 border-yellow-300 shadow-yellow-500/50' : '';
    
    return `${baseClass} ${pressedStyle} transition-all duration-150 transform active:scale-95`;
  };

  const getControlsLayout = () => {
    if (!isActive || !currentState) {
      return 'flex flex-col space-y-4';
    }

    // Use flexbox layout optimized for splitscreen
    return orientation === 'landscape' 
      ? 'flex flex-col justify-between h-full p-4' 
      : 'flex flex-row justify-between items-center p-4';
  };

  const getDPadSize = () => {
    if (deviceType === DeviceType.Mobile) {
      return orientation === 'landscape' ? 'w-16 h-16' : 'w-20 h-20';
    }
    return 'w-24 h-24';
  };

  const getActionButtonSize = () => {
    if (deviceType === DeviceType.Mobile) {
      return orientation === 'landscape' ? 'w-6 h-6' : 'w-8 h-8';
    }
    return 'w-10 h-10';
  };

  const getButtonTextSize = () => {
    if (deviceType === DeviceType.Mobile) {
      return orientation === 'landscape' ? 'text-xs' : 'text-sm';
    }
    return 'text-sm';
  };

  return (
    <div className={`${getControlsLayout()} bg-gray-900 rounded-lg`}>
      {/* D-Pad Section */}
      <div className="flex-shrink-0">
        <div className={`${getDPadSize()} relative`}>
          {/* D-Pad Background */}
          <div className="absolute inset-0 bg-gradient-to-br from-gray-700 to-gray-900 rounded-lg shadow-inner ring-2 ring-gray-600/50" />
          
          {/* Cross Pattern */}
          <div className="absolute left-1/2 top-1 bottom-1 w-4 bg-gray-700 transform -translate-x-1/2 rounded-sm shadow-md" />
          <div className="absolute top-1/2 left-1 right-1 h-4 bg-gray-700 transform -translate-y-1/2 rounded-sm shadow-md" />
          
          {/* Direction Buttons */}
          <button
            className={getButtonClass('UP', 'absolute top-0 left-1/2 transform -translate-x-1/2 w-3 h-3 text-xs rounded-full text-gray-400 hover:text-white')}
            onMouseDown={() => handleButtonPress('UP')}
            onMouseUp={() => handleButtonRelease('UP')}
            onTouchStart={() => handleButtonPress('UP')}
            onTouchEnd={() => handleButtonRelease('UP')}
          >
            ↑
          </button>
          <button
            className={getButtonClass('DOWN', 'absolute bottom-0 left-1/2 transform -translate-x-1/2 w-3 h-3 text-xs rounded-full text-gray-400 hover:text-white')}
            onMouseDown={() => handleButtonPress('DOWN')}
            onMouseUp={() => handleButtonRelease('DOWN')}
            onTouchStart={() => handleButtonPress('DOWN')}
            onTouchEnd={() => handleButtonRelease('DOWN')}
          >
            ↓
          </button>
          <button
            className={getButtonClass('LEFT', 'absolute left-0 top-1/2 transform -translate-y-1/2 w-3 h-3 text-xs rounded-full text-gray-400 hover:text-white')}
            onMouseDown={() => handleButtonPress('LEFT')}
            onMouseUp={() => handleButtonRelease('LEFT')}
            onTouchStart={() => handleButtonPress('LEFT')}
            onTouchEnd={() => handleButtonRelease('LEFT')}
          >
            ←
          </button>
          <button
            className={getButtonClass('RIGHT', 'absolute right-0 top-1/2 transform -translate-y-1/2 w-3 h-3 text-xs rounded-full text-gray-400 hover:text-white')}
            onMouseDown={() => handleButtonPress('RIGHT')}
            onMouseUp={() => handleButtonRelease('RIGHT')}
            onTouchStart={() => handleButtonPress('RIGHT')}
            onTouchEnd={() => handleButtonRelease('RIGHT')}
          >
            →
          </button>
        </div>
      </div>

      {/* Center Section - Start/Select/System Buttons */}
      <div className="flex-1 flex flex-col items-center justify-center space-y-2">
        {/* Start/Select Buttons */}
        <div className="flex space-x-2">
          <button
            className={getButtonClass('SELECT', `${getButtonTextSize()} font-bold px-2 py-1 rounded-lg shadow-lg border-2 bg-gradient-to-br from-gray-700 to-gray-800 border-gray-600 hover:from-gray-600 hover:to-gray-700 text-white`)}
            onMouseDown={() => handleButtonPress('SELECT')}
            onMouseUp={() => handleButtonRelease('SELECT')}
            onTouchStart={() => handleButtonPress('SELECT')}
            onTouchEnd={() => handleButtonRelease('SELECT')}
          >
            SELECT
          </button>
          <button
            className={getButtonClass('START', `${getButtonTextSize()} font-bold px-2 py-1 rounded-lg shadow-lg border-2 bg-gradient-to-br from-gray-700 to-gray-800 border-gray-600 hover:from-gray-600 hover:to-gray-700 text-white`)}
            onMouseDown={() => handleButtonPress('START')}
            onMouseUp={() => handleButtonRelease('START')}
            onTouchStart={() => handleButtonPress('START')}
            onTouchEnd={() => handleButtonRelease('START')}
          >
            START
          </button>
        </div>

        {/* System Controls */}
        <div className="flex space-x-2">
          <button
            onClick={onToggleFullscreen}
            className={`flex items-center space-x-1 px-2 py-1 rounded-lg shadow-lg transition-all duration-200 transform hover:scale-105 active:scale-95 ${
              isFullscreen
                ? 'bg-red-500 text-white hover:bg-red-600'
                : 'bg-blue-500 text-white hover:bg-blue-600'
            }`}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          >
            {isFullscreen ? (
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M3 4a1 1 0 011-1h4a1 1 0 010 2H6.414l2.293 2.293a1 1 0 01-1.414 1.414L5 6.414V8a1 1 0 01-2 0V4zm9 1a1 1 0 010-2h4a1 1 0 011 1v4a1 1 0 01-2 0V6.414l-2.293 2.293a1 1 0 01-1.414-1.414L13.586 5H12zm-9 7a1 1 0 012 0v1.586l2.293-2.293a1 1 0 011.414 1.414L6.414 15H8a1 1 0 010 2H4a1 1 0 01-1-1v-4zm13-1a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 010-2h1.586l-2.293-2.293a1 1 0 011.414-1.414L15 13.586V12a1 1 0 011-1z" clipRule="evenodd" />
              </svg>
            ) : (
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M3 4a1 1 0 011-1h4a1 1 0 010 2H6.414l2.293 2.293a1 1 0 01-1.414 1.414L5 6.414V8a1 1 0 01-2 0V4zm9 1a1 1 0 010-2h4a1 1 0 011 1v4a1 1 0 01-2 0V6.414l-2.293 2.293a1 1 0 01-1.414-1.414L13.586 5H12zm-9 7a1 1 0 012 0v1.586l2.293-2.293a1 1 0 011.414 1.414L6.414 15H8a1 1 0 010 2H4a1 1 0 01-1-1v-4zm13-1a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 010-2h1.586l-2.293-2.293a1 1 0 011.414-1.414L15 13.586V12a1 1 0 011-1z" clipRule="evenodd" />
              </svg>
            )}
            <span className={`${getButtonTextSize()} font-medium`}>
              {isFullscreen ? 'Exit' : 'Full'}
            </span>
          </button>
        </div>
      </div>

      {/* Action Buttons Section */}
      <div className="flex-shrink-0">
        <div className="flex flex-col items-center space-y-1">
          {/* Top Action Button */}
          <button
            className={getButtonClass('X', `${getActionButtonSize()} rounded-full shadow-lg border-2 bg-gradient-to-br from-gray-700 to-gray-800 border-gray-600 hover:from-gray-600 hover:to-gray-700`)}
            onMouseDown={() => handleButtonPress('X')}
            onMouseUp={() => handleButtonRelease('X')}
            onTouchStart={() => handleButtonPress('X')}
            onTouchEnd={() => handleButtonRelease('X')}
          >
            <span className={`text-white font-bold ${getButtonTextSize()}`}>X</span>
          </button>
          
          {/* Middle Action Buttons */}
          <div className="flex space-x-2">
            <button
              className={getButtonClass('Y', `${getActionButtonSize()} rounded-full shadow-lg border-2 bg-gradient-to-br from-gray-700 to-gray-800 border-gray-600 hover:from-gray-600 hover:to-gray-700`)}
              onMouseDown={() => handleButtonPress('Y')}
              onMouseUp={() => handleButtonRelease('Y')}
              onTouchStart={() => handleButtonPress('Y')}
              onTouchEnd={() => handleButtonRelease('Y')}
            >
              <span className={`text-white font-bold ${getButtonTextSize()}`}>Y</span>
            </button>
            <button
              className={getButtonClass('A', `${getActionButtonSize()} rounded-full shadow-lg border-2 bg-gradient-to-br from-red-500 to-red-600 border-red-400 hover:from-red-600 hover:to-red-700`)}
              onMouseDown={() => handleButtonPress('A')}
              onMouseUp={() => handleButtonRelease('A')}
              onTouchStart={() => handleButtonPress('A')}
              onTouchEnd={() => handleButtonRelease('A')}
            >
              <span className={`text-white font-bold ${getButtonTextSize()}`}>A</span>
            </button>
          </div>
          
          {/* Bottom Action Button */}
          <button
            className={getButtonClass('B', `${getActionButtonSize()} rounded-full shadow-lg border-2 bg-gradient-to-br from-blue-500 to-blue-600 border-blue-400 hover:from-blue-600 hover:to-blue-700`)}
            onMouseDown={() => handleButtonPress('B')}
            onMouseUp={() => handleButtonRelease('B')}
            onTouchStart={() => handleButtonPress('B')}
            onTouchEnd={() => handleButtonRelease('B')}
          >
            <span className={`text-white font-bold ${getButtonTextSize()}`}>B</span>
          </button>
        </div>
      </div>
    </div>
  );
};