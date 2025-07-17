import { Container } from './Container';

// Domain Services
import { GameService } from '../../domain/services/GameService';
import { EmulatorService } from '../../domain/services/EmulatorService';

// Repositories
import { GameRepository } from '../../domain/repositories/GameRepository';
import { EmulatorRepository } from '../../domain/repositories/EmulatorRepository';
import { LocalStorageGameRepository } from '../repositories/LocalStorageGameRepository';
import { InMemoryEmulatorRepository } from '../repositories/InMemoryEmulatorRepository';

// Infrastructure Services
import { WebEmulatorService } from '../services/WebEmulatorService';
import { FileSystemService } from '../services/FileSystemService';

// Application Services
import { LoadGameUseCase } from '../../application/useCases/LoadGameUseCase';
import { CreateGameUseCase } from '../../application/useCases/CreateGameUseCase';
import { EmulatorControlUseCase } from '../../application/useCases/EmulatorControlUseCase';

// Command and Query Handlers
import { LoadGameCommandHandlerImpl } from '../../application/handlers/LoadGameCommandHandler';
import { CreateGameCommandHandlerImpl } from '../../application/handlers/CreateGameCommandHandler';
import { EmulatorControlCommandHandlerImpl } from '../../application/handlers/EmulatorControlCommandHandler';
import { GetGameQueryHandlerImpl } from '../../application/handlers/GetGameQueryHandler';
import { GetEmulatorQueryHandlerImpl } from '../../application/handlers/GetEmulatorQueryHandler';
import { GetAllGamesQueryHandlerImpl } from '../../application/handlers/GetAllGamesQueryHandler';

// CQRS
import type { CommandBus } from '../../application/cqrs/CommandBus';
import { InMemoryCommandBus } from '../../application/cqrs/CommandBus';
import type { QueryBus } from '../../application/cqrs/QueryBus';
import { InMemoryQueryBus } from '../../application/cqrs/QueryBus';

export class ServiceRegistry {
  private container: Container;

  constructor() {
    this.container = new Container();
    this.registerServices();
  }

  private registerServices(): void {
    // Infrastructure Services
    this.container.registerSingleton(
      FileSystemService,
      () => new FileSystemService()
    );

    // Domain Services
    this.container.registerSingleton(
      GameService,
      () => new GameService()
    );

    this.container.registerSingleton(
      EmulatorService,
      () => new WebEmulatorService()
    );

    // Repositories
    this.container.registerSingleton(
      'GameRepository',
      () => new LocalStorageGameRepository()
    );

    this.container.registerSingleton(
      'EmulatorRepository',
      () => new InMemoryEmulatorRepository()
    );

    // Use Cases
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

    // Command Handlers
    this.container.registerSingleton(
      LoadGameCommandHandlerImpl,
      () => new LoadGameCommandHandlerImpl(
        this.container.resolve(LoadGameUseCase)
      )
    );

    this.container.registerSingleton(
      CreateGameCommandHandlerImpl,
      () => new CreateGameCommandHandlerImpl(
        this.container.resolve(CreateGameUseCase)
      )
    );

    this.container.registerSingleton(
      EmulatorControlCommandHandlerImpl,
      () => new EmulatorControlCommandHandlerImpl(
        this.container.resolve(EmulatorControlUseCase)
      )
    );

    // Query Handlers
    this.container.registerSingleton(
      GetGameQueryHandlerImpl,
      () => new GetGameQueryHandlerImpl(
        this.container.resolve('GameRepository')
      )
    );

    this.container.registerSingleton(
      GetEmulatorQueryHandlerImpl,
      () => new GetEmulatorQueryHandlerImpl(
        this.container.resolve('EmulatorRepository')
      )
    );

    this.container.registerSingleton(
      GetAllGamesQueryHandlerImpl,
      () => new GetAllGamesQueryHandlerImpl(
        this.container.resolve('GameRepository')
      )
    );

    // CQRS Buses
    this.container.registerSingleton(
      'CommandBus',
      () => {
        const bus = new InMemoryCommandBus();
        // Register command handlers
        bus.register('LoadGameCommand', this.container.resolve(LoadGameCommandHandlerImpl));
        bus.register('CreateGameCommand', this.container.resolve(CreateGameCommandHandlerImpl));
        bus.register('EmulatorControlCommand', this.container.resolve(EmulatorControlCommandHandlerImpl));
        return bus;
      }
    );

    this.container.registerSingleton(
      'QueryBus',
      () => {
        const bus = new InMemoryQueryBus();
        // Register query handlers
        bus.register('GetGameQuery', this.container.resolve(GetGameQueryHandlerImpl));
        bus.register('GetEmulatorQuery', this.container.resolve(GetEmulatorQueryHandlerImpl));
        bus.register('GetAllGamesQuery', this.container.resolve(GetAllGamesQueryHandlerImpl));
        return bus;
      }
    );
  }

  getContainer(): Container {
    return this.container;
  }

  resolve<T>(identifier: any): T {
    return this.container.resolve(identifier);
  }
}