export class RomFile {
  private constructor(
    private readonly _filename: string,
    private readonly _data: ArrayBuffer,
    private readonly _size: number,
    private readonly _type: string
  ) {
    this.validateRomFile();
  }

  static create(filename: string, data: ArrayBuffer, type: string): RomFile {
    return new RomFile(filename, data, data.byteLength, type);
  }

  static fromFile(file: File): Promise<RomFile> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const data = reader.result as ArrayBuffer;
        resolve(new RomFile(file.name, data, file.size, file.type));
      };
      reader.onerror = () => reject(new Error('Failed to read ROM file'));
      reader.readAsArrayBuffer(file);
    });
  }

  get filename(): string {
    return this._filename;
  }

  get data(): ArrayBuffer {
    return this._data;
  }

  get size(): number {
    return this._size;
  }

  get type(): string {
    return this._type;
  }

  get extension(): string {
    return this._filename.split('.').pop()?.toLowerCase() || '';
  }

  private validateRomFile(): void {
    if (this._size === 0) {
      throw new Error('ROM file cannot be empty');
    }

    if (this._size > 32 * 1024 * 1024) { // 32MB max
      throw new Error('ROM file is too large');
    }

    if (!this.isValidGbaRom()) {
      throw new Error('Invalid GBA ROM file');
    }
  }

  private isValidGbaRom(): boolean {
    const validExtensions = ['gba', 'bin'];
    return validExtensions.includes(this.extension);
  }

  equals(other: RomFile): boolean {
    return this._filename === other._filename &&
           this._size === other._size &&
           this._type === other._type;
  }
}