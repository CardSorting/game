'use client';

import React from 'react';
import { GBAEmulatorContainer } from './GBAEmulatorContainer';

interface GBAEmulatorProps {
  romUrl?: string;
  biosUrl?: string;
  width?: number;
  height?: number;
  autoLoad?: boolean;
}

export const GBAEmulator: React.FC<GBAEmulatorProps> = (props) => {
  return <GBAEmulatorContainer {...props} />;
};
