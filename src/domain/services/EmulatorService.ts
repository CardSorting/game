import { Emulator } from '../entities/Emulator';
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
  getGBAInstance(emulator: Emulator): any;
}

export class EmulatorService implements EmulatorServiceContract {
  private emulatorInstances = new Map<string, any>();

  createEmulator(width: number = 240, height: number = 160): Emulator {
    const emulatorId = this.generateEmulatorId();
    return Emulator.create(emulatorId, width, height);
  }

  initializeEmulator(emulator: Emulator, canvas: HTMLCanvasElement): void {
    emulator.setCanvas(canvas);
    
    if (typeof window !== 'undefined' && (window as any).GameBoyAdvance) {
      const gbaInstance = new (window as any).GameBoyAdvance();
      gbaInstance.setCanvas(canvas);
      
      this.emulatorInstances.set(emulator.id, gbaInstance);
      emulator.initialize();
    } else {
      throw new Error('GameBoyAdvance emulator not available');
    }
  }

  async loadGame(emulator: Emulator, game: Game, romFile: RomFile, biosFile?: BiosFile): Promise<void> {
    const gbaInstance = this.emulatorInstances.get(emulator.id);
    if (!gbaInstance) {
      throw new Error('Emulator not initialized');
    }

    try {
      if (biosFile) {
        gbaInstance.setBios(biosFile.getBuffer());
      }

      gbaInstance.setRom(romFile.getBuffer());
      gbaInstance.runStable();
      
      emulator.loadGame(game);
      game.load();
    } catch (error) {
      throw new Error(`Failed to load game: ${error}`);
    }
  }

  pauseGame(emulator: Emulator): void {
    const gbaInstance = this.emulatorInstances.get(emulator.id);
    if (!gbaInstance) {
      throw new Error('Emulator not initialized');
    }

    gbaInstance.pause();
  }

  resumeGame(emulator: Emulator): void {
    const gbaInstance = this.emulatorInstances.get(emulator.id);
    if (!gbaInstance) {
      throw new Error('Emulator not initialized');
    }

    gbaInstance.runStable();
  }

  resetGame(emulator: Emulator): void {
    const gbaInstance = this.emulatorInstances.get(emulator.id);
    if (!gbaInstance) {
      throw new Error('Emulator not initialized');
    }

    gbaInstance.reset();
  }

  async toggleFullscreen(emulator: Emulator): Promise<void> {
    const canvas = emulator.getState().canvas;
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
    const gbaInstance = this.emulatorInstances.get(emulator.id);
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
    const gbaInstance = this.emulatorInstances.get(emulator.id);
    if (!gbaInstance) {
      throw new Error('Emulator not initialized');
    }

    try {
      gbaInstance.loadState?.(saveData);
    } catch (error) {
      throw new Error(`Failed to load save state: ${error}`);
    }
  }

  getGBAInstance(emulator: Emulator): any {
    return this.emulatorInstances.get(emulator.id);
  }

  private generateEmulatorId(): string {
    return `emulator_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
