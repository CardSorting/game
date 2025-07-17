import { RomFile } from '../../domain/valueObjects/RomFile';
import { BiosFile } from '../../domain/valueObjects/BiosFile';

export interface LoadGameCommand {
  type: 'LOAD_GAME';
  romFile: RomFile;
  biosFile?: BiosFile;
  source: 'file' | 'url';
  url?: string;
  gameId: string;
  emulatorId: string;
}

export interface LoadGameFromFileCommand {
  type: 'LOAD_GAME_FROM_FILE';
  romFile: RomFile;
  biosFile?: BiosFile;
  gameId: string;
  emulatorId: string;
}

export interface LoadGameFromUrlCommand {
  type: 'LOAD_GAME_FROM_URL';
  romUrl: string;
  biosUrl?: string;
  gameId: string;
  emulatorId: string;
}

export type GameCommand = LoadGameCommand | LoadGameFromFileCommand | LoadGameFromUrlCommand;

export interface LoadGameResult {
  success: boolean;
  gameId?: string;
  error?: string;
}

export abstract class LoadGameCommandHandler {
  abstract execute(command: LoadGameCommand): Promise<LoadGameResult>;
}
