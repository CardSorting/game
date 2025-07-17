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
  private static readonly SCRIPT_SOURCES = [
    '/gbajs/js/util.js',
    '/gbajs/js/core.js',
    '/gbajs/js/arm.js',
    '/gbajs/js/thumb.js',
    '/gbajs/js/mmu.js',
    '/gbajs/js/io.js',
    '/gbajs/js/audio.js',
    '/gbajs/js/video.js',
    '/gbajs/js/video/proxy.js',
    '/gbajs/js/video/software.js',
    '/gbajs/js/irq.js',
    '/gbajs/js/keypad.js',
    '/gbajs/js/sio.js',
    '/gbajs/js/savedata.js',
    '/gbajs/js/gpio.js',
    '/gbajs/js/gba.js',
    '/gbajs/resources/xhr.js'
  ];

  private scriptsLoaded = false;

  async initializeEmulator(emulator: Emulator, canvas: HTMLCanvasElement): Promise<void> {
    if (!this.scriptsLoaded) {
      await this.loadEmulatorScripts();
      this.scriptsLoaded = true;
    }

    super.initializeEmulator(emulator, canvas);
  }

  private async loadEmulatorScripts(): Promise<void> {
    if (typeof window === 'undefined') {
      throw new Error('Window object not available');
    }

    let scriptsLoaded = 0;
    
    for (const src of WebEmulatorService.SCRIPT_SOURCES) {
      await new Promise<void>((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        script.onload = () => {
          scriptsLoaded++;
          console.log(`Loaded: ${src} (${scriptsLoaded}/${WebEmulatorService.SCRIPT_SOURCES.length})`);
          resolve();
        };
        script.onerror = () => {
          console.warn(`Failed to load: ${src}`);
          reject(new Error(`Failed to load script: ${src}`));
        };
        document.head.appendChild(script);
      });
    }

    if (scriptsLoaded !== WebEmulatorService.SCRIPT_SOURCES.length) {
      throw new Error('Failed to load all emulator scripts');
    }

    // Clean up prototype pollution from GBA.js util.js
    if (Object.prototype.inherit) {
      delete Object.prototype.inherit;
    }
  }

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