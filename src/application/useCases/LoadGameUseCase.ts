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
      // Get the specific emulator by ID if provided, otherwise get first available
      let emulator;
      if (command.emulatorId) {
        emulator = await this.emulatorRepository.findById(command.emulatorId);
      } else {
        const emulators = await this.emulatorRepository.findAll();
        emulator = emulators[0];
      }
      
      if (!emulator) {
        return {
          success: false,
          error: 'Emulator not initialized'
        };
      }

      let romFile: RomFile;
      let biosFile: BiosFile | undefined;

      if (command.source === 'file') {
        // Trust that the command contains properly constructed RomFile and BiosFile objects
        romFile = command.romFile;
        biosFile = command.biosFile;
      } else if (command.source === 'url' && command.url) {
        // For URL-based loading, fetch the files
        const romResponse = await fetch(command.url);
        const romBuffer = await romResponse.arrayBuffer();
        romFile = new RomFile(romBuffer, 'game.gba');
        
        if (command.biosFile) {
          biosFile = command.biosFile;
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
