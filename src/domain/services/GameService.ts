import { Game, GameId } from '../entities/Game';
import { RomFile } from '../valueObjects/RomFile';
import { BiosFile } from '../valueObjects/BiosFile';

export interface GameServiceContract {
  createGame(name: string, romFile: RomFile, biosFile?: BiosFile): Game;
  validateGameCompatibility(romFile: RomFile): boolean;
  calculateGameHash(romFile: RomFile): string;
  extractGameMetadata(romFile: RomFile): GameMetadata;
}

export interface GameMetadata {
  readonly title: string;
  readonly gameCode: string;
  readonly makerCode: string;
  readonly version: number;
  readonly region: string;
}

export class GameService implements GameServiceContract {
  createGame(name: string, romFile: RomFile, biosFile?: BiosFile): Game {
    if (!this.validateGameCompatibility(romFile)) {
      throw new Error('ROM file is not compatible with this emulator');
    }

    const gameId: GameId = { value: this.generateGameId(romFile) };
    const game = Game.create(gameId, name, romFile.getName(), biosFile?.getName());
    
    return game;
  }

  validateGameCompatibility(romFile: RomFile): boolean {
    try {
      const metadata = this.extractGameMetadata(romFile);
      return metadata.title !== '' && metadata.gameCode !== '';
    } catch {
      return false;
    }
  }

  calculateGameHash(romFile: RomFile): string {
    const data = new Uint8Array(romFile.data);
    let hash = 0;
    for (let i = 0; i < data.length; i++) {
      hash = ((hash << 5) - hash + data[i]) & 0xffffffff;
    }
    return hash.toString(16);
  }

  extractGameMetadata(romFile: RomFile): GameMetadata {
    const data = new Uint8Array(romFile.data);
    
    if (data.length < 0xA0 + 16) {
      throw new Error('ROM file is too small to contain valid metadata');
    }

    const title = this.extractString(data, 0xA0, 12);
    const gameCode = this.extractString(data, 0xAC, 4);
    const makerCode = this.extractString(data, 0xB0, 2);
    const version = data[0xBC];
    
    return {
      title: title.trim(),
      gameCode: gameCode.trim(),
      makerCode: makerCode.trim(),
      version,
      region: this.determineRegion(gameCode)
    };
  }

  private generateGameId(romFile: RomFile): string {
    const hash = this.calculateGameHash(romFile);
    return `game_${hash}_${Date.now()}`;
  }

  private extractString(data: Uint8Array, offset: number, length: number): string {
    const bytes = data.slice(offset, offset + length);
    return new TextDecoder('ascii').decode(bytes);
  }

  private determineRegion(gameCode: string): string {
    if (gameCode.length < 4) return 'Unknown';
    
    const regionCode = gameCode.charAt(3);
    switch (regionCode) {
      case 'J': return 'Japan';
      case 'E': return 'USA';
      case 'P': return 'Europe';
      case 'U': return 'USA';
      default: return 'Unknown';
    }
  }
}
