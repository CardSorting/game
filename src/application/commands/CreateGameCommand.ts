import { GameId } from '../../domain/entities/Game';

export interface CreateGameCommand {
  readonly type: 'CreateGameCommand';
  readonly name: string;
  readonly romFile: File;
  readonly biosFile?: File;
}

export interface CreateGameResult {
  readonly success: boolean;
  readonly gameId: GameId;
  readonly error?: string;
}

export abstract class CreateGameCommandHandler {
  abstract execute(command: CreateGameCommand): Promise<CreateGameResult>;
}