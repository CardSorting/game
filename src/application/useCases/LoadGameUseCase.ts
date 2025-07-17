import { GameRepository } from '../../domain/repositories/GameRepository';
import { EmulatorRepository } from '../../domain/repositories/EmulatorRepository';
import { GameService } from '../../domain/services/GameService';
import { EmulatorService } from '../../domain/services/EmulatorService';
import { RomFile } from '../../domain/valueObjects/RomFile';
import { BiosFile } from '../../domain/valueObjects/BiosFile';
import { LoadGameCommand, LoadGameResult } from '../commands/LoadGameCommand';
import { Game, GameId } from '../../domain/entities/Game';

export class LoadGameUseCase {
  constructor(
    private readonly gameRepository: GameRepository,
    private readonly emulatorRepository: EmulatorRepository,
    private readonly gameService: GameService,
    private readonly emulatorService: EmulatorService
  ) {}

  async execute(command: LoadGameCommand): Promise<LoadGameResult> {
    try {
      // Get first available emulator (simplified)
      const emulators = await this.emulatorRepository.findAll();
      const emulator = emulators[0];
      
      if (!emulator) {
        return {
          success: false,
          error: 'Emulator not found'
        };
      }

      let romFile: RomFile;
      let biosFile: BiosFile | undefined;

      if (command.source === 'file') {
        romFile = command.romFile;
        biosFile = command.biosFile;
      } else if (command.source === 'url' && command.url) {
        // For URL-based loading, we'd need to fetch the files
        const romResponse = await fetch(command.url);
        const romBuffer = await romResponse.arrayBuffer();
        romFile = new RomFile(romBuffer, 'game.gba');
        
        if (command.biosFile) {
          const biosResponse = await fetch(command.biosFile.getName());
          const biosBuffer = await biosResponse.arrayBuffer();
          biosFile = new BiosFile(biosBuffer);
        }
      } else {
        return {
          success: false,
          error: 'Invalid source type'
        };
      }

      // Create or get game
      const gameId: GameId = { value: command.gameId || `game_${Date.now()}` };
      let game = await this.gameRepository.findById(gameId);
      
      if (!game) {
        game = Game.create(gameId, 'Loaded Game', 'game.gba');
      }

      await this.emulatorService.loadGame(emulator, game, romFile, biosFile);

      await this.gameRepository.save(game);
      await this.emulatorRepository.save(emulator);

      return {
        success: true,
        gameId: game.id.value
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }
}
