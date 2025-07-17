export interface StartEmulatorCommand {
  type: 'START_EMULATOR';
}

export interface PauseEmulatorCommand {
  type: 'PAUSE_EMULATOR';
}

export interface ResetEmulatorCommand {
  type: 'RESET_EMULATOR';
}

export interface ToggleAudioCommand {
  type: 'TOGGLE_AUDIO';
}

export interface SetCanvasCommand {
  type: 'SET_CANVAS';
  canvas: HTMLCanvasElement;
}

export interface ToggleFullscreenCommand {
  type: 'TOGGLE_FULLSCREEN';
}

export interface EnableHapticFeedbackCommand {
  type: 'ENABLE_HAPTIC_FEEDBACK';
  enabled: boolean;
}

export interface PressButtonCommand {
  type: 'PRESS_BUTTON';
  button: string;
}

export interface ReleaseButtonCommand {
  type: 'RELEASE_BUTTON';
  button: string;
}

export type EmulatorControlCommand = 
  | StartEmulatorCommand
  | PauseEmulatorCommand
  | ResetEmulatorCommand
  | ToggleAudioCommand
  | SetCanvasCommand
  | ToggleFullscreenCommand
  | EnableHapticFeedbackCommand
  | PressButtonCommand
  | ReleaseButtonCommand;

export interface EmulatorControlResult {
  success: boolean;
  error?: string;
}

export abstract class EmulatorControlCommandHandler {
  abstract execute(command: EmulatorControlCommand): Promise<EmulatorControlResult>;
}

export enum EmulatorAction {
  START = 'START',
  PAUSE = 'PAUSE',
  RESET = 'RESET',
  TOGGLE_AUDIO = 'TOGGLE_AUDIO',
  TOGGLE_FULLSCREEN = 'TOGGLE_FULLSCREEN',
  SAVE_STATE = 'SAVE_STATE',
  LOAD_STATE = 'LOAD_STATE'
}
