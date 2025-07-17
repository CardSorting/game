import { GameRepository } from '../../domain/repositories/GameRepository';
import { GameService } from '../../domain/services/GameService';
import { RomFile } from '../../domain/valueObjects/RomFile';
import { BiosFile } from '../../domain/valueObjects/BiosFile';
import { CreateGameCommand, CreateGameResult } from '../commands/CreateGameCommand';

export class CreateGameUseCase {
  constructor(
    private readonly gameRepository: GameRepository,
    private readonly gameService: GameService
  ) {}

  async execute(command: CreateGameCommand): Promise<CreateGameResult> {
    try {
      const romFile = await RomFile.fromFile(command.romFile);
      const biosFile = command.biosFile ? await BiosFile.fromFile(command.biosFile) : undefined;

      const game = this.gameService.createGame(command.name, romFile, biosFile);

      await this.gameRepository.save(game);

      return {
        success: true,
        gameId: game.id
      };
    } catch (error) {
      return {
        success: false,
        gameId: { value: '' },
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }
}