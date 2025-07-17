import { GameId } from '../../domain/entities/Game';
import { EmulatorId } from '../../domain/entities/Emulator';

export interface LoadGameCommand {
  readonly type: 'LoadGameCommand';
  readonly emulatorId: EmulatorId;
  readonly gameId: GameId;
  readonly romFile: File;
  readonly biosFile?: File;
}

export interface LoadGameResult {
  readonly success: boolean;
  readonly gameId: GameId;
  readonly emulatorId: EmulatorId;
  readonly error?: string;
}

export abstract class LoadGameCommandHandler {
  abstract execute(command: LoadGameCommand): Promise<LoadGameResult>;
}