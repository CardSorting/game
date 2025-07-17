'use client';

import React from 'react';

interface GameBoyLayoutProps {
  orientation: 'portrait' | 'landscape';
  controlsVisible: boolean;
  onVisibilityChange: () => void;
  children: React.ReactNode;
}

export const GameBoyLayout: React.FC<GameBoyLayoutProps> = ({
  orientation,
  controlsVisible,
  onVisibilityChange,
  children
}) => {
  return (
    <div className={`gameboy-body ${orientation} ${controlsVisible ? 'controls-visible' : 'controls-hidden'}`} onClick={onVisibilityChange}>
      <div className="gameboy-screen">
        {/* The EmulatorCanvas will be rendered here by the container */}
      </div>
      <div className="gameboy-controls">
        {children}
      </div>
    </div>
  );
};
