'use client';

import React from 'react';

interface ControlButtonsProps {
  onCommand: (command: any) => void;
}

export const ControlButtons: React.FC<ControlButtonsProps> = ({ onCommand }) => {
  return (
    <div className="flex space-x-2">
      <button onClick={() => onCommand({ type: 'START_EMULATOR' })}>Start</button>
      <button onClick={() => onCommand({ type: 'PAUSE_EMULATOR' })}>Pause</button>
      <button onClick={() => onCommand({ type: 'RESET_EMULATOR' })}>Reset</button>
      <button onClick={() => onCommand({ type: 'TOGGLE_AUDIO' })}>Toggle Audio</button>
    </div>
  );
};
