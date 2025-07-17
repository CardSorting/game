import { EmulatorRepository } from '../../domain/repositories/EmulatorRepository';
import { EmulatorService } from '../../domain/services/EmulatorService';
import { EmulatorControlCommand, EmulatorControlResult } from '../commands/EmulatorControlCommand';

export class EmulatorControlUseCase {
  constructor(
    private readonly emulatorRepository: EmulatorRepository,
    private readonly emulatorService: EmulatorService
  ) {}

  async execute(command: EmulatorControlCommand): Promise<EmulatorControlResult> {
    try {
      // Get the first available emulator (simplified for now)
      const emulators = await this.emulatorRepository.findAll();
      const emulator = emulators[0];
      
      if (!emulator) {
        return {
          success: false,
          error: 'Emulator not found'
        };
      }

      switch (command.type) {
        case 'START_EMULATOR':
          this.emulatorService.resumeGame(emulator);
          break;
        case 'PAUSE_EMULATOR':
          this.emulatorService.pauseGame(emulator);
          break;
        case 'RESET_EMULATOR':
          this.emulatorService.resetGame(emulator);
          break;
        case 'TOGGLE_AUDIO':
          emulator.toggleAudio();
          break;
        case 'SET_CANVAS':
          this.emulatorService.initializeEmulator(emulator, command.canvas);
          break;
        case 'TOGGLE_FULLSCREEN':
          await this.emulatorService.toggleFullscreen(emulator);
          break;
        case 'ENABLE_HAPTIC_FEEDBACK':
          // Handle haptic feedback
          break;
        case 'PRESS_BUTTON':
          // Button handling would need to be implemented via GBA instance
          break;
        case 'RELEASE_BUTTON':
          // Button handling would need to be implemented via GBA instance
          break;
        default:
          throw new Error(`Unknown command type: ${(command as any).type}`);
      }

      await this.emulatorRepository.save(emulator);

      return {
        success: true
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }
}
