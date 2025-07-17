import { Container } from '../../infrastructure/di/Container';
import { GameRepository } from '../../domain/repositories/GameRepository';
import { EmulatorRepository } from '../../domain/repositories/EmulatorRepository';
import { GameService } from '../../domain/services/GameService';
import { EmulatorService } from '../../domain/services/EmulatorService';
import { MockGameRepository } from '../mocks/MockGameRepository';
import { MockEmulatorService } from '../mocks/MockEmulatorService';
import { InMemoryEmulatorRepository } from '../../infrastructure/repositories/InMemoryEmulatorRepository';
import { LoadGameUseCase } from '../../application/useCases/LoadGameUseCase';
import { CreateGameUseCase } from '../../application/useCases/CreateGameUseCase';
import { EmulatorControlUseCase } from '../../application/useCases/EmulatorControlUseCase';

export class TestContainer {
  private container: Container;

  constructor() {
    this.container = new Container();
    this.setupTestServices();
  }

  private setupTestServices(): void {
    // Mock repositories
    this.container.registerSingleton(
      'GameRepository',
      () => new MockGameRepository()
    );

    this.container.registerSingleton(
      'EmulatorRepository',
      () => new InMemoryEmulatorRepository()
    );

    // Domain services
    this.container.registerSingleton(
      GameService,
      () => new GameService()
    );

    this.container.registerSingleton(
      EmulatorService,
      () => new MockEmulatorService()
    );

    // Use cases
    this.container.registerSingleton(
      LoadGameUseCase,
      () => new LoadGameUseCase(
        this.container.resolve('GameRepository'),
        this.container.resolve('EmulatorRepository'),
        this.container.resolve(GameService),
        this.container.resolve(EmulatorService)
      )
    );

    this.container.registerSingleton(
      CreateGameUseCase,
      () => new CreateGameUseCase(
        this.container.resolve('GameRepository'),
        this.container.resolve(GameService)
      )
    );

    this.container.registerSingleton(
      EmulatorControlUseCase,
      () => new EmulatorControlUseCase(
        this.container.resolve('EmulatorRepository'),
        this.container.resolve(EmulatorService)
      )
    );
  }

  resolve<T>(identifier: any): T {
    return this.container.resolve(identifier);
  }

  clear(): void {
    this.container.clear();
  }
}