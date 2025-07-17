export class BiosFile {
  private static readonly EXPECTED_SIZE = 16 * 1024; // 16KB
  private static readonly VALID_EXTENSIONS = ['bin', 'bios'];

  private constructor(
    private readonly _filename: string,
    private readonly _data: ArrayBuffer,
    private readonly _size: number
  ) {
    this.validateBiosFile();
  }

  static create(filename: string, data: ArrayBuffer): BiosFile {
    return new BiosFile(filename, data, data.byteLength);
  }

  static fromFile(file: File): Promise<BiosFile> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const data = reader.result as ArrayBuffer;
        resolve(new BiosFile(file.name, data, file.size));
      };
      reader.onerror = () => reject(new Error('Failed to read BIOS file'));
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

  get extension(): string {
    return this._filename.split('.').pop()?.toLowerCase() || '';
  }

  private validateBiosFile(): void {
    if (this._size !== BiosFile.EXPECTED_SIZE) {
      throw new Error(`BIOS file must be exactly ${BiosFile.EXPECTED_SIZE} bytes`);
    }

    if (!this.isValidBiosFile()) {
      throw new Error('Invalid BIOS file extension');
    }
  }

  private isValidBiosFile(): boolean {
    return BiosFile.VALID_EXTENSIONS.includes(this.extension);
  }

  equals(other: BiosFile): boolean {
    return this._filename === other._filename &&
           this._size === other._size;
  }
}