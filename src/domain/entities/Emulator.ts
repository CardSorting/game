import { Game } from './Game';

export interface EmulatorState {
  isInitialized: boolean;
  isLoaded: boolean;
  currentGame: Game | null;
  error: string | null;
  audioEnabled: boolean;
  isRunning: boolean;
  isFullscreen: boolean;
  canvas: HTMLCanvasElement | null;
}

export class Emulator {
  private state: EmulatorState;
  public readonly id: string;

  constructor(id: string, initialState: Partial<EmulatorState> = {}) {
    this.id = id;
    this.state = {
      isInitialized: false,
      isLoaded: false,
      currentGame: null,
      error: null,
      audioEnabled: false,
      isRunning: false,
      isFullscreen: false,
      canvas: null,
      ...initialState
    };
  }

  static create(id: string, width: number, height: number): Emulator {
    return new Emulator(id);
  }

  static fromState(state: EmulatorState, id?: string): Emulator {
    const emulator = new Emulator(id || 'temp-id');
    emulator.state = { ...state };
    return emulator;
  }

  getState(): EmulatorState {
    return { ...this.state };
  }

  toState(): EmulatorState {
    return this.getState();
  }

  initialize(): void {
    this.state = { ...this.state, isInitialized: true, error: null };
  }

  loadGame(game: Game): void {
    this.state = {
      ...this.state,
      currentGame: game,
      isLoaded: true,
      error: null
    };
  }

  setCanvas(canvas: HTMLCanvasElement): void {
    this.state = { ...this.state, canvas };
  }

  setError(error: string): void {
    this.state = { ...this.state, error };
  }

  clearError(): void {
    this.state = { ...this.state, error: null };
  }

  toggleAudio(): void {
    this.state = { ...this.state, audioEnabled: !this.state.audioEnabled };
  }

  start(): void {
    this.state = { ...this.state, isRunning: true };
  }

  pause(): void {
    this.state = { ...this.state, isRunning: false };
  }

  reset(): void {
    this.state = {
      isInitialized: false,
      isLoaded: false,
      currentGame: null,
      error: null,
      audioEnabled: false,
      isRunning: false,
      isFullscreen: false,
      canvas: this.state.canvas
    };
  }

  enterFullscreen(): void {
    this.state = { ...this.state, isFullscreen: true };
  }

  exitFullscreen(): void {
    this.state = { ...this.state, isFullscreen: false };
  }

  toggleFullscreen(): void {
    this.state = { ...this.state, isFullscreen: !this.state.isFullscreen };
  }

  get isFullscreen(): boolean {
    return this.state.isFullscreen;
  }
}
