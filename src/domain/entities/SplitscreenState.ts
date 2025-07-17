export interface SplitscreenState {
  readonly isActive: boolean;
  readonly orientation: 'landscape' | 'portrait';
  readonly canvasPosition: CanvasPosition;
  readonly controlsPosition: ControlsPosition;
  readonly canvasSize: Size;
  readonly controlsSize: Size;
  readonly timestamp: number;
}

export interface CanvasPosition {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface ControlsPosition {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface Size {
  readonly width: number;
  readonly height: number;
}

export interface ViewportDimensions {
  readonly width: number;
  readonly height: number;
  readonly devicePixelRatio: number;
}

export class SplitscreenStateEntity {
  constructor(
    private readonly _id: string,
    private readonly _state: SplitscreenState,
    private readonly _viewportDimensions: ViewportDimensions
  ) {}

  get id(): string {
    return this._id;
  }

  get state(): SplitscreenState {
    return this._state;
  }

  get viewportDimensions(): ViewportDimensions {
    return this._viewportDimensions;
  }

  get isActive(): boolean {
    return this._state.isActive;
  }

  get orientation(): 'landscape' | 'portrait' {
    return this._state.orientation;
  }

  get canvasPosition(): CanvasPosition {
    return this._state.canvasPosition;
  }

  get controlsPosition(): ControlsPosition {
    return this._state.controlsPosition;
  }

  calculateOptimalLayout(): SplitscreenState {
    const { width, height } = this._viewportDimensions;
    const isLandscape = width > height;
    
    if (isLandscape) {
      return this.calculateLandscapeLayout();
    } else {
      return this.calculatePortraitLayout();
    }
  }

  private calculateLandscapeLayout(): SplitscreenState {
    const { width, height } = this._viewportDimensions;
    const controlsWidth = Math.min(width * 0.4, 400);
    const canvasWidth = width - controlsWidth;
    
    return {
      ...this._state,
      orientation: 'landscape',
      canvasPosition: {
        x: 0,
        y: 0,
        width: canvasWidth,
        height: height
      },
      controlsPosition: {
        x: canvasWidth,
        y: 0,
        width: controlsWidth,
        height: height
      },
      canvasSize: {
        width: canvasWidth,
        height: height
      },
      controlsSize: {
        width: controlsWidth,
        height: height
      }
    };
  }

  private calculatePortraitLayout(): SplitscreenState {
    const { width, height } = this._viewportDimensions;
    const controlsHeight = Math.min(height * 0.4, 300);
    const canvasHeight = height - controlsHeight;
    
    return {
      ...this._state,
      orientation: 'portrait',
      canvasPosition: {
        x: 0,
        y: 0,
        width: width,
        height: canvasHeight
      },
      controlsPosition: {
        x: 0,
        y: canvasHeight,
        width: width,
        height: controlsHeight
      },
      canvasSize: {
        width: width,
        height: canvasHeight
      },
      controlsSize: {
        width: width,
        height: controlsHeight
      }
    };
  }

  withNewViewportDimensions(dimensions: ViewportDimensions): SplitscreenStateEntity {
    return new SplitscreenStateEntity(
      this._id,
      this._state,
      dimensions
    );
  }

  withActiveState(isActive: boolean): SplitscreenStateEntity {
    return new SplitscreenStateEntity(
      this._id,
      {
        ...this._state,
        isActive,
        timestamp: Date.now()
      },
      this._viewportDimensions
    );
  }

  equals(other: SplitscreenStateEntity): boolean {
    return this._id === other._id &&
           this._state.isActive === other._state.isActive &&
           this._state.orientation === other._state.orientation &&
           JSON.stringify(this._state.canvasPosition) === JSON.stringify(other._state.canvasPosition) &&
           JSON.stringify(this._state.controlsPosition) === JSON.stringify(other._state.controlsPosition);
  }
}