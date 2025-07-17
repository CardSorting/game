import { CreateGameCommandHandler, CreateGameCommand, CreateGameResult } from '../commands/CreateGameCommand';
import { CreateGameUseCase } from '../useCases/CreateGameUseCase';

export class CreateGameCommandHandlerImpl extends CreateGameCommandHandler {
  constructor(private readonly createGameUseCase: CreateGameUseCase) {
    super();
  }

  async execute(command: CreateGameCommand): Promise<CreateGameResult> {
    return this.createGameUseCase.execute(command);
  }
}