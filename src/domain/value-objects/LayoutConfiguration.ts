export class LayoutConfiguration {
  private constructor(
    private readonly _canvasAspectRatio: AspectRatio,
    private readonly _minCanvasSize: Size,
    private readonly _maxCanvasSize: Size,
    private readonly _controlsMinSize: Size,
    private readonly _padding: Padding
  ) {}

  static create(
    canvasAspectRatio: AspectRatio,
    minCanvasSize: Size,
    maxCanvasSize: Size,
    controlsMinSize: Size,
    padding: Padding
  ): LayoutConfiguration {
    return new LayoutConfiguration(
      canvasAspectRatio,
      minCanvasSize,
      maxCanvasSize,
      controlsMinSize,
      padding
    );
  }

  static default(): LayoutConfiguration {
    return new LayoutConfiguration(
      AspectRatio.fromRatio(240, 160), // GBA aspect ratio
      Size.create(200, 133),
      Size.create(800, 533),
      Size.create(120, 200),
      Padding.create(16, 16, 16, 16)
    );
  }

  get canvasAspectRatio(): AspectRatio {
    return this._canvasAspectRatio;
  }

  get minCanvasSize(): Size {
    return this._minCanvasSize;
  }

  get maxCanvasSize(): Size {
    return this._maxCanvasSize;
  }

  get controlsMinSize(): Size {
    return this._controlsMinSize;
  }

  get padding(): Padding {
    return this._padding;
  }

  calculateOptimalCanvasSize(availableWidth: number, availableHeight: number): Size {
    const paddedWidth = availableWidth - this._padding.left - this._padding.right;
    const paddedHeight = availableHeight - this._padding.top - this._padding.bottom;
    
    const widthBasedHeight = paddedWidth / this._canvasAspectRatio.ratio;
    const heightBasedWidth = paddedHeight * this._canvasAspectRatio.ratio;
    
    let optimalWidth: number;
    let optimalHeight: number;
    
    if (widthBasedHeight <= paddedHeight) {
      optimalWidth = paddedWidth;
      optimalHeight = widthBasedHeight;
    } else {
      optimalWidth = heightBasedWidth;
      optimalHeight = paddedHeight;
    }
    
    // Ensure within bounds
    optimalWidth = Math.max(this._minCanvasSize.width, Math.min(optimalWidth, this._maxCanvasSize.width));
    optimalHeight = Math.max(this._minCanvasSize.height, Math.min(optimalHeight, this._maxCanvasSize.height));
    
    return Size.create(optimalWidth, optimalHeight);
  }
}

export class AspectRatio {
  private constructor(
    private readonly _ratio: number,
    private readonly _width: number,
    private readonly _height: number
  ) {}

  static fromRatio(width: number, height: number): AspectRatio {
    if (width <= 0 || height <= 0) {
      throw new Error('Aspect ratio dimensions must be positive');
    }
    return new AspectRatio(width / height, width, height);
  }

  get ratio(): number {
    return this._ratio;
  }

  get width(): number {
    return this._width;
  }

  get height(): number {
    return this._height;
  }

  equals(other: AspectRatio): boolean {
    return Math.abs(this._ratio - other._ratio) < 0.001;
  }
}

export class Size {
  private constructor(
    private readonly _width: number,
    private readonly _height: number
  ) {}

  static create(width: number, height: number): Size {
    if (width < 0 || height < 0) {
      throw new Error('Size dimensions cannot be negative');
    }
    return new Size(width, height);
  }

  get width(): number {
    return this._width;
  }

  get height(): number {
    return this._height;
  }

  get area(): number {
    return this._width * this._height;
  }

  scale(factor: number): Size {
    if (factor <= 0) {
      throw new Error('Scale factor must be positive');
    }
    return Size.create(this._width * factor, this._height * factor);
  }

  equals(other: Size): boolean {
    return this._width === other._width && this._height === other._height;
  }
}

export class Padding {
  private constructor(
    private readonly _top: number,
    private readonly _right: number,
    private readonly _bottom: number,
    private readonly _left: number
  ) {}

  static create(top: number, right: number, bottom: number, left: number): Padding {
    if (top < 0 || right < 0 || bottom < 0 || left < 0) {
      throw new Error('Padding values cannot be negative');
    }
    return new Padding(top, right, bottom, left);
  }

  static uniform(value: number): Padding {
    return Padding.create(value, value, value, value);
  }

  get top(): number {
    return this._top;
  }

  get right(): number {
    return this._right;
  }

  get bottom(): number {
    return this._bottom;
  }

  get left(): number {
    return this._left;
  }

  get horizontal(): number {
    return this._left + this._right;
  }

  get vertical(): number {
    return this._top + this._bottom;
  }

  equals(other: Padding): boolean {
    return this._top === other._top &&
           this._right === other._right &&
           this._bottom === other._bottom &&
           this._left === other._left;
  }
}