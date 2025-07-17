export interface GameId {
  readonly value: string;
}

export interface GameState {
  readonly id: GameId;
  readonly name: string;
  readonly romPath: string;
  readonly biosPath?: string;
  readonly isLoaded: boolean;
  readonly isPaused: boolean;
  readonly saveData?: ArrayBuffer;
  readonly createdAt: Date;
  readonly lastPlayedAt?: Date;
}

export class Game {
  private constructor(
    private readonly _id: GameId,
    private _name: string,
    private _romPath: string,
    private _biosPath?: string,
    private _isLoaded: boolean = false,
    private _isPaused: boolean = false,
    private _saveData?: ArrayBuffer,
    private readonly _createdAt: Date = new Date(),
    private _lastPlayedAt?: Date
  ) {}

  static create(
    id: GameId,
    name: string,
    romPath: string,
    biosPath?: string
  ): Game {
    return new Game(id, name, romPath, biosPath);
  }

  static fromState(state: GameState): Game {
    return new Game(
      state.id,
      state.name,
      state.romPath,
      state.biosPath,
      state.isLoaded,
      state.isPaused,
      state.saveData,
      state.createdAt,
      state.lastPlayedAt
    );
  }

  get id(): GameId {
    return this._id;
  }

  get name(): string {
    return this._name;
  }

  get romPath(): string {
    return this._romPath;
  }

  get biosPath(): string | undefined {
    return this._biosPath;
  }

  get isLoaded(): boolean {
    return this._isLoaded;
  }

  get isPaused(): boolean {
    return this._isPaused;
  }

  get saveData(): ArrayBuffer | undefined {
    return this._saveData;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get lastPlayedAt(): Date | undefined {
    return this._lastPlayedAt;
  }

  load(): void {
    this._isLoaded = true;
    this._lastPlayedAt = new Date();
  }

  pause(): void {
    if (!this._isLoaded) {
      throw new Error('Cannot pause game that is not loaded');
    }
    this._isPaused = true;
  }

  resume(): void {
    if (!this._isLoaded) {
      throw new Error('Cannot resume game that is not loaded');
    }
    this._isPaused = false;
    this._lastPlayedAt = new Date();
  }

  reset(): void {
    this._isPaused = false;
    this._lastPlayedAt = new Date();
  }

  updateSaveData(saveData: ArrayBuffer): void {
    this._saveData = saveData;
  }

  toState(): GameState {
    return {
      id: this._id,
      name: this._name,
      romPath: this._romPath,
      biosPath: this._biosPath,
      isLoaded: this._isLoaded,
      isPaused: this._isPaused,
      saveData: this._saveData,
      createdAt: this._createdAt,
      lastPlayedAt: this._lastPlayedAt
    };
  }
}