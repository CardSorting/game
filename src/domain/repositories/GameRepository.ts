import { Game, GameId } from '../entities/Game';

export interface GameRepositoryContract {
  save(game: Game): Promise<void>;
  findById(id: GameId): Promise<Game | null>;
  findByName(name: string): Promise<Game | null>;
  findAll(): Promise<Game[]>;
  delete(id: GameId): Promise<void>;
  exists(id: GameId): Promise<boolean>;
}

export abstract class GameRepository implements GameRepositoryContract {
  abstract save(game: Game): Promise<void>;
  abstract findById(id: GameId): Promise<Game | null>;
  abstract findByName(name: string): Promise<Game | null>;
  abstract findAll(): Promise<Game[]>;
  abstract delete(id: GameId): Promise<void>;
  abstract exists(id: GameId): Promise<boolean>;
}