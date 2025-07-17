import { LoadGameCommandHandler, LoadGameCommand, LoadGameResult } from '../commands/LoadGameCommand';
import { LoadGameUseCase } from '../useCases/LoadGameUseCase';

export class LoadGameCommandHandlerImpl extends LoadGameCommandHandler {
  constructor(private readonly loadGameUseCase: LoadGameUseCase) {
    super();
  }

  async execute(command: LoadGameCommand): Promise<LoadGameResult> {
    return this.loadGameUseCase.execute(command);
  }
}
