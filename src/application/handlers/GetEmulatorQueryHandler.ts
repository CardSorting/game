import { GetEmulatorQueryHandler, GetEmulatorQuery, GetEmulatorResult } from '../queries/GetEmulatorQuery';
import { EmulatorRepository } from '../../domain/repositories/EmulatorRepository';

export class GetEmulatorQueryHandlerImpl extends GetEmulatorQueryHandler {
  constructor(private readonly emulatorRepository: EmulatorRepository) {
    super();
  }

  async execute(query: GetEmulatorQuery): Promise<GetEmulatorResult> {
    try {
      const emulator = await this.emulatorRepository.findById(query.emulatorId);
      
      if (!emulator) {
        return {
          success: false,
          error: 'Emulator not found'
        };
      }

      return {
        success: true,
        emulator: emulator.toState()
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }
}