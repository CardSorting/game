import { Emulator, EmulatorState } from '../../domain/entities/Emulator';
import { EmulatorRepository } from '../../domain/repositories/EmulatorRepository';

export class InMemoryEmulatorRepository extends EmulatorRepository {
  private emulators = new Map<string, EmulatorState>();

  async save(emulator: Emulator): Promise<void> {
    this.emulators.set(emulator.id, emulator.toState());
  }

  async findById(id: string): Promise<Emulator | null> {
    const emulatorState = this.emulators.get(id);
    return emulatorState ? Emulator.fromState(emulatorState, id) : null;
  }

  async findAll(): Promise<Emulator[]> {
    return Array.from(this.emulators.entries())
      .map(([id, state]) => Emulator.fromState(state, id));
  }

  async delete(id: string): Promise<void> {
    this.emulators.delete(id);
  }

  async exists(id: string): Promise<boolean> {
    return this.emulators.has(id);
  }
}
