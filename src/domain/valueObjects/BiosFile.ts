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
    const buffer = await file.arrayBuffer();
    return new BiosFile(buffer, file.name);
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
