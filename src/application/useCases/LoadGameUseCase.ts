import { GameRepository } from '../../domain/repositories/GameRepository';
import { EmulatorRepository } from '../../domain/repositories/EmulatorRepository';
import { GameService } from '../../domain/services/GameService';
import { EmulatorService } from '../../domain/services/EmulatorService';
import { RomFile } from '../../domain/valueObjects/RomFile';
import { BiosFile } from '../../domain/valueObjects/BiosFile';
import { LoadGameCommand, LoadGameResult } from '../commands/LoadGameCommand';

export class LoadGameUseCase {
  constructor(
    private readonly gameRepository: GameRepository,
    private readonly emulatorRepository: EmulatorRepository,
    private readonly gameService: GameService,
    private readonly emulatorService: EmulatorService
  ) {}

  async execute(command: LoadGameCommand): Promise<LoadGameResult> {
    try {
      const game = await this.gameRepository.findById(command.gameId);
      if (!game) {
        return {
          success: false,
          gameId: command.gameId,
          emulatorId: command.emulatorId,
          error: 'Game not found'
        };
      }

      const emulator = await this.emulatorRepository.findById(command.emulatorId);
      if (!emulator) {
        return {
          success: false,
          gameId: command.gameId,
          emulatorId: command.emulatorId,
          error: 'Emulator not found'
        };
      }

      const romFile = await RomFile.fromFile(command.romFile);
      const biosFile = command.biosFile ? await BiosFile.fromFile(command.biosFile) : undefined;

      await this.emulatorService.loadGame(emulator, game, romFile, biosFile);

      await this.gameRepository.save(game);
      await this.emulatorRepository.save(emulator);

      return {
        success: true,
        gameId: command.gameId,
        emulatorId: command.emulatorId
      };
    } catch (error) {
      return {
        success: false,
        gameId: command.gameId,
        emulatorId: command.emulatorId,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }
}