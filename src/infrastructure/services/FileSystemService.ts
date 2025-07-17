import { RomFile } from '../../domain/valueObjects/RomFile';
import { BiosFile } from '../../domain/valueObjects/BiosFile';

export interface FileSystemServiceContract {
  loadRomFromFile(file: File): Promise<RomFile>;
  loadBiosFromFile(file: File): Promise<BiosFile>;
  loadRomFromUrl(url: string): Promise<RomFile>;
  loadBiosFromUrl(url: string): Promise<BiosFile>;
  validateFileType(file: File, expectedTypes: string[]): boolean;
}

export class FileSystemService implements FileSystemServiceContract {
  async loadRomFromFile(file: File): Promise<RomFile> {
    if (!this.validateFileType(file, ['gba', 'bin'])) {
      throw new Error('Invalid ROM file type');
    }
    
    return RomFile.fromFile(file);
  }

  async loadBiosFromFile(file: File): Promise<BiosFile> {
    if (!this.validateFileType(file, ['bin', 'bios'])) {
      throw new Error('Invalid BIOS file type');
    }
    
    return BiosFile.fromFile(file);
  }

  async loadRomFromUrl(url: string): Promise<RomFile> {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch ROM from ${url}: ${response.statusText}`);
    }
    
    const buffer = await response.arrayBuffer();
    const filename = this.extractFilenameFromUrl(url);
    
    return RomFile.create(filename, buffer, 'application/octet-stream');
  }

  async loadBiosFromUrl(url: string): Promise<BiosFile> {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch BIOS from ${url}: ${response.statusText}`);
    }
    
    const buffer = await response.arrayBuffer();
    const filename = this.extractFilenameFromUrl(url);
    
    return BiosFile.create(filename, buffer);
  }

  validateFileType(file: File, expectedTypes: string[]): boolean {
    const extension = file.name.split('.').pop()?.toLowerCase();
    return extension ? expectedTypes.includes(extension) : false;
  }

  private extractFilenameFromUrl(url: string): string {
    const parts = url.split('/');
    return parts[parts.length - 1] || 'file';
  }
}