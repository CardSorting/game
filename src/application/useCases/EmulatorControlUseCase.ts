import { EmulatorRepository } from '../../domain/repositories/EmulatorRepository';
import { EmulatorService } from '../../domain/services/EmulatorService';
import { EmulatorControlCommand, EmulatorControlResult, EmulatorAction } from '../commands/EmulatorControlCommand';

export class EmulatorControlUseCase {
  constructor(
    private readonly emulatorRepository: EmulatorRepository,
    private readonly emulatorService: EmulatorService
  ) {}

  async execute(command: EmulatorControlCommand): Promise<EmulatorControlResult> {
    try {
      const emulator = await this.emulatorRepository.findById(command.emulatorId);
      if (!emulator) {
        return {
          success: false,
          emulatorId: command.emulatorId,
          action: command.action,
          error: 'Emulator not found'
        };
      }

      let data: any = undefined;

      switch (command.action) {
        case EmulatorAction.PAUSE:
          this.emulatorService.pauseGame(emulator);
          break;
        case EmulatorAction.RESUME:
          this.emulatorService.resumeGame(emulator);
          break;
        case EmulatorAction.RESET:
          this.emulatorService.resetGame(emulator);
          break;
        case EmulatorAction.TOGGLE_FULLSCREEN:
          await this.emulatorService.toggleFullscreen(emulator);
          break;
        case EmulatorAction.SAVE_STATE:
          data = this.emulatorService.saveGameState(emulator);
          break;
        case EmulatorAction.LOAD_STATE:
          if (command.data) {
            this.emulatorService.loadGameState(emulator, command.data);
          }
          break;
        default:
          throw new Error(`Unknown action: ${command.action}`);
      }

      await this.emulatorRepository.save(emulator);

      return {
        success: true,
        emulatorId: command.emulatorId,
        action: command.action,
        data
      };
    } catch (error) {
      return {
        success: false,
        emulatorId: command.emulatorId,
        action: command.action,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }
}