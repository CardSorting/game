import { Emulator, EmulatorId, EmulatorState } from '../../domain/entities/Emulator';
import { EmulatorRepository } from '../../domain/repositories/EmulatorRepository';

export class InMemoryEmulatorRepository extends EmulatorRepository {
  private emulators = new Map<string, EmulatorState>();

  async save(emulator: Emulator): Promise<void> {
    this.emulators.set(emulator.id.value, emulator.toState());
  }

  async findById(id: EmulatorId): Promise<Emulator | null> {
    const emulatorState = this.emulators.get(id.value);
    return emulatorState ? Emulator.fromState(emulatorState) : null;
  }

  async findAll(): Promise<Emulator[]> {
    return Array.from(this.emulators.values())
      .map(state => Emulator.fromState(state));
  }

  async delete(id: EmulatorId): Promise<void> {
    this.emulators.delete(id.value);
  }

  async exists(id: EmulatorId): Promise<boolean> {
    return this.emulators.has(id.value);
  }
}