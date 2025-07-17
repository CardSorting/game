import { GameId } from './Game';

export interface EmulatorId {
  readonly value: string;
}

export interface EmulatorState {
  readonly id: EmulatorId;
  readonly canvasElement?: HTMLCanvasElement;
  readonly width: number;
  readonly height: number;
  readonly isInitialized: boolean;
  readonly isFullscreen: boolean;
  readonly currentGameId?: GameId;
  readonly keypadConfig: KeypadConfig;
}

export interface KeypadConfig {
  readonly eatInput: boolean;
  readonly mappings: KeyMapping[];
}

export interface KeyMapping {
  readonly key: string;
  readonly action: string;
}

export class Emulator {
  private constructor(
    private readonly _id: EmulatorId,
    private _canvasElement?: HTMLCanvasElement,
    private _width: number = 240,
    private _height: number = 160,
    private _isInitialized: boolean = false,
    private _isFullscreen: boolean = false,
    private _currentGameId?: GameId,
    private _keypadConfig: KeypadConfig = {
      eatInput: true,
      mappings: []
    }
  ) {}

  static create(
    id: EmulatorId,
    width: number = 240,
    height: number = 160
  ): Emulator {
    return new Emulator(id, undefined, width, height);
  }

  static fromState(state: EmulatorState): Emulator {
    return new Emulator(
      state.id,
      state.canvasElement,
      state.width,
      state.height,
      state.isInitialized,
      state.isFullscreen,
      state.currentGameId,
      state.keypadConfig
    );
  }

  get id(): EmulatorId {
    return this._id;
  }

  get canvasElement(): HTMLCanvasElement | undefined {
    return this._canvasElement;
  }

  get width(): number {
    return this._width;
  }

  get height(): number {
    return this._height;
  }

  get isInitialized(): boolean {
    return this._isInitialized;
  }

  get isFullscreen(): boolean {
    return this._isFullscreen;
  }

  get currentGameId(): GameId | undefined {
    return this._currentGameId;
  }

  get keypadConfig(): KeypadConfig {
    return this._keypadConfig;
  }

  setCanvas(canvas: HTMLCanvasElement): void {
    this._canvasElement = canvas;
  }

  initialize(): void {
    if (!this._canvasElement) {
      throw new Error('Canvas element must be set before initialization');
    }
    this._isInitialized = true;
  }

  loadGame(gameId: GameId): void {
    if (!this._isInitialized) {
      throw new Error('Emulator must be initialized before loading game');
    }
    this._currentGameId = gameId;
  }

  enterFullscreen(): void {
    this._isFullscreen = true;
  }

  exitFullscreen(): void {
    this._isFullscreen = false;
  }

  updateKeypadConfig(config: KeypadConfig): void {
    this._keypadConfig = config;
  }

  resize(width: number, height: number): void {
    this._width = width;
    this._height = height;
  }

  toState(): EmulatorState {
    return {
      id: this._id,
      canvasElement: this._canvasElement,
      width: this._width,
      height: this._height,
      isInitialized: this._isInitialized,
      isFullscreen: this._isFullscreen,
      currentGameId: this._currentGameId,
      keypadConfig: this._keypadConfig
    };
  }
}