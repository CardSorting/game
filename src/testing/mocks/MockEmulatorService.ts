import { EmulatorService } from '../../domain/services/EmulatorService';
import { Emulator, EmulatorId } from '../../domain/entities/Emulator';
import { Game } from '../../domain/entities/Game';
import { RomFile } from '../../domain/valueObjects/RomFile';
import { BiosFile } from '../../domain/valueObjects/BiosFile';

export class MockEmulatorService extends EmulatorService {
  private emulators = new Map<string, any>();
  private mockGameStates = new Map<string, ArrayBuffer>();

  createEmulator(width: number = 240, height: number = 160): Emulator {
    const emulatorId: EmulatorId = { value: `mock_emulator_${Date.now()}` };
    return Emulator.create(emulatorId, width, height);
  }

  initializeEmulator(emulator: Emulator, canvas: HTMLCanvasElement): void {
    emulator.setCanvas(canvas);
    
    const mockGbaInstance = {
      setCanvas: jest.fn(),
      setBios: jest.fn(),
      setRom: jest.fn(),
      runStable: jest.fn(),
      pause: jest.fn(),
      reset: jest.fn(),
      paused: false,
      keypad: { eatInput: true }
    };
    
    this.emulators.set(emulator.id.value, mockGbaInstance);
    emulator.initialize();
  }

  async loadGame(emulator: Emulator, game: Game, romFile: RomFile, biosFile?: BiosFile): Promise<void> {
    const mockGbaInstance = this.emulators.get(emulator.id.value);
    if (!mockGbaInstance) {
      throw new Error('Emulator not initialized');
    }

    mockGbaInstance.setRom(romFile.data);
    if (biosFile) {
      mockGbaInstance.setBios(biosFile.data);
    }
    mockGbaInstance.runStable();
    
    emulator.loadGame(game.id);
    game.load();
  }

  pauseGame(emulator: Emulator): void {
    const mockGbaInstance = this.emulators.get(emulator.id.value);
    if (!mockGbaInstance) {
      throw new Error('Emulator not initialized');
    }
    mockGbaInstance.pause();
  }

  resumeGame(emulator: Emulator): void {
    const mockGbaInstance = this.emulators.get(emulator.id.value);
    if (!mockGbaInstance) {
      throw new Error('Emulator not initialized');
    }
    mockGbaInstance.runStable();
  }

  resetGame(emulator: Emulator): void {
    const mockGbaInstance = this.emulators.get(emulator.id.value);
    if (!mockGbaInstance) {
      throw new Error('Emulator not initialized');
    }
    mockGbaInstance.reset();
  }

  async toggleFullscreen(emulator: Emulator): Promise<void> {
    if (emulator.isFullscreen) {
      emulator.exitFullscreen();
    } else {
      emulator.enterFullscreen();
    }
  }

  saveGameState(emulator: Emulator): ArrayBuffer | null {
    const mockData = new ArrayBuffer(1024);
    this.mockGameStates.set(emulator.id.value, mockData);
    return mockData;
  }

  loadGameState(emulator: Emulator, saveData: ArrayBuffer): void {
    this.mockGameStates.set(emulator.id.value, saveData);
  }

  // Test helpers
  getMockGbaInstance(emulatorId: string): any {
    return this.emulators.get(emulatorId);
  }

  clear(): void {
    this.emulators.clear();
    this.mockGameStates.clear();
  }
}