import { Emulator } from '../entities/Emulator';

export interface EmulatorRepositoryContract {
  save(emulator: Emulator): Promise<void>;
  findById(id: string): Promise<Emulator | null>;
  findAll(): Promise<Emulator[]>;
  delete(id: string): Promise<void>;
  exists(id: string): Promise<boolean>;
}

export abstract class EmulatorRepository implements EmulatorRepositoryContract {
  abstract save(emulator: Emulator): Promise<void>;
  abstract findById(id: string): Promise<Emulator | null>;
  abstract findAll(): Promise<Emulator[]>;
  abstract delete(id: string): Promise<void>;
  abstract exists(id: string): Promise<boolean>;
}
