import { GBAEmulator } from '../presentation/components/GBAEmulator';

interface GBAEmulatorProps {
  romUrl?: string;
  biosUrl?: string;
  width?: number;
  height?: number;
}

export default function GBAEmulatorWrapper({ 
  romUrl, 
  biosUrl,
  width = 240,
  height = 160 
}: GBAEmulatorProps) {
  return (
    <GBAEmulator 
      romUrl={romUrl}
      biosUrl={biosUrl}
      width={width}
      height={height}
    />
  );
}