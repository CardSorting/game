export class BiosFile {
  private readonly buffer: ArrayBuffer;
  private readonly name: string;
  private readonly size: number;

  constructor(buffer: ArrayBuffer, name: string = 'bios.bin') {
    this.validateBiosFile(buffer);
    this.buffer = buffer;
    this.name = name;
    this.size = buffer.byteLength;
  }

  private validateBiosFile(buffer: ArrayBuffer): void {
    if (!buffer || buffer.byteLength === 0) {
      throw new Error('BIOS file cannot be empty');
    }

    // GBA BIOS should be exactly 16KB
    if (buffer.byteLength !== 16384) {
      throw new Error('Invalid BIOS file size. Expected 16KB');
    }
  }

  static create(buffer: ArrayBuffer, name?: string): BiosFile {
    return new BiosFile(buffer, name);
  }

  static async fromFile(file: File): Promise<BiosFile> {
    const buffer = await BiosFile.readFileAsArrayBuffer(file);
    return new BiosFile(buffer, file.name);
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

  isValid(): boolean {
    try {
      this.validateBiosFile(this.buffer);
      return true;
    } catch {
      return false;
    }
  }
}
