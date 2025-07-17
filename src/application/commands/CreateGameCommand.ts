import { GameId } from '../../domain/entities/Game';
import { RomFile } from '../../domain/valueObjects/RomFile';
import { BiosFile } from '../../domain/valueObjects/BiosFile';

export interface CreateGameCommand {
  readonly type: 'CreateGameCommand';
  readonly name: string;
  readonly romFile: RomFile;
  readonly biosFile?: BiosFile;
}

export interface CreateGameResult {
  readonly success: boolean;
  readonly gameId: GameId;
  readonly error?: string;
}

export abstract class CreateGameCommandHandler {
  abstract execute(command: CreateGameCommand): Promise<CreateGameResult>;
}