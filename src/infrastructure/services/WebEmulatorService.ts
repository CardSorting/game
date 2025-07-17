import { EmulatorService } from '../../domain/services/EmulatorService';
import { Emulator, EmulatorId } from '../../domain/entities/Emulator';
import { Game } from '../../domain/entities/Game';
import { RomFile } from '../../domain/valueObjects/RomFile';
import { BiosFile } from '../../domain/valueObjects/BiosFile';

declare global {
  interface Window {
    GameBoyAdvance?: new () => {
      setCanvas: (canvas: HTMLCanvasElement) => void;
      setBios: (buffer: ArrayBuffer) => void;
      setRom: (buffer: ArrayBuffer) => void;
      runStable: () => void;
      pause: () => void;
      reset: () => void;
      paused: boolean;
      keypad: {
        eatInput: boolean;
      };
    };
  }
}

export class WebEmulatorService extends EmulatorService {

  async loadBiosFromUrl(url: string): Promise<BiosFile> {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to load BIOS from ${url}`);
    }
    
    const buffer = await response.arrayBuffer();
    const filename = url.split('/').pop() || 'bios.bin';
    
    return BiosFile.create(filename, buffer);
  }

  async loadRomFromUrl(url: string): Promise<RomFile> {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to load ROM from ${url}`);
    }
    
    const buffer = await response.arrayBuffer();
    const filename = url.split('/').pop() || 'game.gba';
    
    return RomFile.create(filename, buffer, 'application/octet-stream');
  }
}
