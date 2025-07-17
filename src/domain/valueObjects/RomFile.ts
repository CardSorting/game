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
    const buffer = await file.arrayBuffer();
    return new RomFile(buffer, file.name);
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
    const view = new DataView(this.buffer);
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
