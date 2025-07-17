export interface GetEmulatorQuery {
  readonly type: 'GetEmulatorQuery';
  readonly emulatorId: string;
}

export interface GetEmulatorResult {
  readonly success: boolean;
  readonly emulator?: any;
  readonly error?: string;
}

export abstract class GetEmulatorQueryHandler {
  abstract execute(query: GetEmulatorQuery): Promise<GetEmulatorResult>;
}
