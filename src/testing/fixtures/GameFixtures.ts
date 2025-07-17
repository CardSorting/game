import { Game, GameId } from '../../domain/entities/Game';
import { RomFile } from '../../domain/valueObjects/RomFile';
import { BiosFile } from '../../domain/valueObjects/BiosFile';

export class GameFixtures {
  static createTestGame(name: string = 'Test Game'): Game {
    const gameId: GameId = { value: `test_game_${Date.now()}` };
    return Game.create(gameId, name, 'test-rom.gba', 'test-bios.bin');
  }

  static createTestRomFile(filename: string = 'test-game.gba'): RomFile {
    const data = new ArrayBuffer(1024 * 1024); // 1MB test ROM
    const view = new Uint8Array(data);
    
    // Add minimal GBA header
    view[0xA0] = 0x54; // 'T'
    view[0xA1] = 0x65; // 'e'
    view[0xA2] = 0x73; // 's'
    view[0xA3] = 0x74; // 't'
    
    view[0xAC] = 0x54; // Game code 'T'
    view[0xAD] = 0x53; // Game code 'S'
    view[0xAE] = 0x54; // Game code 'T'
    view[0xAF] = 0x45; // Game code 'E' (USA)
    
    view[0xB0] = 0x30; // Maker code '0'
    view[0xB1] = 0x31; // Maker code '1'
    
    view[0xBC] = 0x00; // Version
    
    return RomFile.create(filename, data, 'application/octet-stream');
  }

  static createTestBiosFile(filename: string = 'test-bios.bin'): BiosFile {
    const data = new ArrayBuffer(16 * 1024); // 16KB BIOS
    return BiosFile.create(filename, data);
  }

  static createTestFile(filename: string, content: string): File {
    const blob = new Blob([content], { type: 'application/octet-stream' });
    return new File([blob], filename);
  }

  static createTestCanvas(): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = 240;
    canvas.height = 160;
    return canvas;
  }
}