import { EmulatorControlCommandHandler, EmulatorControlCommand, EmulatorControlResult } from '../commands/EmulatorControlCommand';
import { EmulatorControlUseCase } from '../useCases/EmulatorControlUseCase';

export class EmulatorControlCommandHandlerImpl extends EmulatorControlCommandHandler {
  constructor(private readonly emulatorControlUseCase: EmulatorControlUseCase) {
    super();
  }

  async execute(command: EmulatorControlCommand): Promise<EmulatorControlResult> {
    return this.emulatorControlUseCase.execute(command);
  }
}