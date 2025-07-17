import { Emulator, EmulatorId } from '../entities/Emulator';

export interface EmulatorRepositoryContract {
  save(emulator: Emulator): Promise<void>;
  findById(id: EmulatorId): Promise<Emulator | null>;
  findAll(): Promise<Emulator[]>;
  delete(id: EmulatorId): Promise<void>;
  exists(id: EmulatorId): Promise<boolean>;
}

export abstract class EmulatorRepository implements EmulatorRepositoryContract {
  abstract save(emulator: Emulator): Promise<void>;
  abstract findById(id: EmulatorId): Promise<Emulator | null>;
  abstract findAll(): Promise<Emulator[]>;
  abstract delete(id: EmulatorId): Promise<void>;
  abstract exists(id: EmulatorId): Promise<boolean>;
}