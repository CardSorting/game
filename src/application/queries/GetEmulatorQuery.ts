import { EmulatorId, EmulatorState } from '../../domain/entities/Emulator';

export interface GetEmulatorQuery {
  readonly type: 'GetEmulatorQuery';
  readonly emulatorId: EmulatorId;
}

export interface GetEmulatorResult {
  readonly success: boolean;
  readonly emulator?: EmulatorState;
  readonly error?: string;
}

export abstract class GetEmulatorQueryHandler {
  abstract execute(query: GetEmulatorQuery): Promise<GetEmulatorResult>;
}