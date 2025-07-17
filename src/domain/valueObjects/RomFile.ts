export class RomFile {
  private readonly buffer: ArrayBuffer;
  private readonly name: string;
  private readonly size: number;

  constructor(buffer: ArrayBuffer, name: string) {
    this.validateRomFile(buffer, name);
    this.buffer = buffer;
    this.name = name;
    this.size = buffer.byteLength;
  }

  private validateRomFile(buffer: ArrayBuffer, name: string): void {
    if (!buffer || buffer.byteLength === 0) {
      throw new Error('ROM file cannot be empty');
    }

    if (!name || !name.toLowerCase().endsWith('.gba')) {
      throw new Error('Invalid ROM file format. Expected .gba file');
    }

    if (buffer.byteLength < 0xC0) {
      throw new Error('ROM file too small');
    }
  }

  static create(buffer: ArrayBuffer, name: string): RomFile {
    return new RomFile(buffer, name);
  }

  static async fromFile(file: File): Promise<RomFile> {
    const buffer = await RomFile.readFileAsArrayBuffer(file);
    return new RomFile(buffer, file.name);
  }

  private static async readFileAsArrayBuffer(file: File): Promise<ArrayBuffer> {
    // Validate that file is a proper File/Blob object
    if (!file || typeof file !== 'object') {
      throw new Error('Invalid file object provided');
    }

    // Check if it has the required properties instead of strict instanceof check
    if (!file.name || typeof file.size !== 'number' || file.type === undefined) {
      throw new Error('Parameter must be a File or Blob-like object');
    }

    // Use modern arrayBuffer() method if available
    if (file.arrayBuffer && typeof file.arrayBuffer === 'function') {
      try {
        return await file.arrayBuffer();
      } catch (error) {
        // Fall back to FileReader if arrayBuffer() fails
        console.warn('arrayBuffer() failed, falling back to FileReader:', error);
      }
    }
    
    // Fallback using FileReader for older browsers
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (reader.result instanceof ArrayBuffer) {
          resolve(reader.result);
        } else {
          reject(new Error('Failed to read file as ArrayBuffer'));
        }
      };
      reader.onerror = () => reject(new Error('Error reading file'));
      reader.readAsArrayBuffer(file);
    });
  }

  getBuffer(): ArrayBuffer {
    return this.buffer;
  }

  get data(): ArrayBuffer {
    return this.buffer;
  }

  getName(): string {
    return this.name;
  }

  getSize(): number {
    return this.size;
  }

  getGameTitle(): string {
    const titleBytes = new Uint8Array(this.buffer, 0xA0, 12);
    return new TextDecoder('ascii').decode(titleBytes).replace(/\0/g, '').trim();
  }

  isValid(): boolean {
    try {
      this.validateRomFile(this.buffer, this.name);
      return true;
    } catch {
      return false;
    }
  }
}
