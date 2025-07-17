import { EmulatorId } from '../../domain/entities/Emulator';

export interface EmulatorControlCommand {
  readonly emulatorId: EmulatorId;
  readonly action: EmulatorAction;
}

export enum EmulatorAction {
  PAUSE = 'pause',
  RESUME = 'resume',
  RESET = 'reset',
  TOGGLE_FULLSCREEN = 'toggle_fullscreen',
  SAVE_STATE = 'save_state',
  LOAD_STATE = 'load_state'
}

export interface EmulatorControlResult {
  readonly success: boolean;
  readonly emulatorId: EmulatorId;
  readonly action: EmulatorAction;
  readonly data?: any;
  readonly error?: string;
}

export abstract class EmulatorControlCommandHandler {
  abstract execute(command: EmulatorControlCommand): Promise<EmulatorControlResult>;
}