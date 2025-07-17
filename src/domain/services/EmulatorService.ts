import { Emulator, EmulatorId } from '../entities/Emulator';
import { Game } from '../entities/Game';
import { RomFile } from '../valueObjects/RomFile';
import { BiosFile } from '../valueObjects/BiosFile';

export interface EmulatorServiceContract {
  createEmulator(width?: number, height?: number): Emulator;
  initializeEmulator(emulator: Emulator, canvas: HTMLCanvasElement): void;
  loadGame(emulator: Emulator, game: Game, romFile: RomFile, biosFile?: BiosFile): Promise<void>;
  pauseGame(emulator: Emulator): void;
  resumeGame(emulator: Emulator): void;
  resetGame(emulator: Emulator): void;
  toggleFullscreen(emulator: Emulator): Promise<void>;
  saveGameState(emulator: Emulator): ArrayBuffer | null;
  loadGameState(emulator: Emulator, saveData: ArrayBuffer): void;
}

export class EmulatorService implements EmulatorServiceContract {
  private emulatorInstances = new Map<string, any>();

  createEmulator(width: number = 240, height: number = 160): Emulator {
    const emulatorId: EmulatorId = { value: this.generateEmulatorId() };
    return Emulator.create(emulatorId, width, height);
  }

  initializeEmulator(emulator: Emulator, canvas: HTMLCanvasElement): void {
    emulator.setCanvas(canvas);
    
    if (typeof window !== 'undefined' && window.GameBoyAdvance) {
      const gbaInstance = new window.GameBoyAdvance();
      gbaInstance.keypad.eatInput = emulator.keypadConfig.eatInput;
      gbaInstance.setCanvas(canvas);
      
      // Fix audio context for modern browsers
      if (gbaInstance.audio && gbaInstance.audio.context) {
        const audioContext = gbaInstance.audio.context;
        if (audioContext.state === 'suspended') {
          // Resume audio context after user interaction
          const resumeAudio = () => {
            audioContext.resume().then(() => {
              console.log('Audio context resumed successfully');
            }).catch(err => {
              console.warn('Failed to resume audio context:', err);
            });
          };
          
          // Try to resume on next user interaction
          const userInteractionEvents = ['click', 'touchstart', 'keydown'];
          userInteractionEvents.forEach(event => {
            document.addEventListener(event, resumeAudio, { once: true });
          });
        }
      }
      
      this.emulatorInstances.set(emulator.id.value, gbaInstance);
      emulator.initialize();
    } else {
      throw new Error('GameBoyAdvance emulator not available');
    }
  }

  async loadGame(emulator: Emulator, game: Game, romFile: RomFile, biosFile?: BiosFile): Promise<void> {
    const gbaInstance = this.emulatorInstances.get(emulator.id.value);
    if (!gbaInstance) {
      throw new Error('Emulator not initialized');
    }

    try {
      if (biosFile) {
        gbaInstance.setBios(biosFile.data);
      }

      gbaInstance.setRom(romFile.data);
      gbaInstance.runStable();
      
      emulator.loadGame(game.id);
      game.load();
    } catch (error) {
      throw new Error(`Failed to load game: ${error}`);
    }
  }

  pauseGame(emulator: Emulator): void {
    const gbaInstance = this.emulatorInstances.get(emulator.id.value);
    if (!gbaInstance) {
      throw new Error('Emulator not initialized');
    }

    gbaInstance.pause();
  }

  resumeGame(emulator: Emulator): void {
    const gbaInstance = this.emulatorInstances.get(emulator.id.value);
    if (!gbaInstance) {
      throw new Error('Emulator not initialized');
    }

    gbaInstance.runStable();
  }

  resetGame(emulator: Emulator): void {
    const gbaInstance = this.emulatorInstances.get(emulator.id.value);
    if (!gbaInstance) {
      throw new Error('Emulator not initialized');
    }

    gbaInstance.reset();
  }

  async toggleFullscreen(emulator: Emulator): Promise<void> {
    const canvas = emulator.canvasElement;
    if (!canvas) {
      throw new Error('Canvas not available');
    }

    try {
      if (!document.fullscreenElement) {
        await canvas.requestFullscreen();
        emulator.enterFullscreen();
      } else {
        await document.exitFullscreen();
        emulator.exitFullscreen();
      }
    } catch (error) {
      throw new Error(`Fullscreen operation failed: ${error}`);
    }
  }

  saveGameState(emulator: Emulator): ArrayBuffer | null {
    const gbaInstance = this.emulatorInstances.get(emulator.id.value);
    if (!gbaInstance) {
      throw new Error('Emulator not initialized');
    }

    try {
      return gbaInstance.saveState?.() || null;
    } catch {
      return null;
    }
  }

  loadGameState(emulator: Emulator, saveData: ArrayBuffer): void {
    const gbaInstance = this.emulatorInstances.get(emulator.id.value);
    if (!gbaInstance) {
      throw new Error('Emulator not initialized');
    }

    try {
      gbaInstance.loadState?.(saveData);
    } catch (error) {
      throw new Error(`Failed to load save state: ${error}`);
    }
  }

  private generateEmulatorId(): string {
    return `emulator_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}