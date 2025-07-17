import { Game, GameId, GameState } from '../../domain/entities/Game';
import { GameRepository } from '../../domain/repositories/GameRepository';

export class LocalStorageGameRepository extends GameRepository {
  private readonly storageKey = 'gba_games';

  async save(game: Game): Promise<void> {
    const games = await this.getAllGames();
    const index = games.findIndex(g => g.id.value === game.id.value);
    
    if (index >= 0) {
      games[index] = game.toState();
    } else {
      games.push(game.toState());
    }
    
    localStorage.setItem(this.storageKey, JSON.stringify(games));
  }

  async findById(id: GameId): Promise<Game | null> {
    const games = await this.getAllGames();
    const gameState = games.find(g => g.id.value === id.value);
    return gameState ? Game.fromState(gameState) : null;
  }

  async findByName(name: string): Promise<Game | null> {
    const games = await this.getAllGames();
    const gameState = games.find(g => g.name === name);
    return gameState ? Game.fromState(gameState) : null;
  }

  async findAll(): Promise<Game[]> {
    const games = await this.getAllGames();
    return games.map(gameState => Game.fromState(gameState));
  }

  async delete(id: GameId): Promise<void> {
    const games = await this.getAllGames();
    const filteredGames = games.filter(g => g.id.value !== id.value);
    localStorage.setItem(this.storageKey, JSON.stringify(filteredGames));
  }

  async exists(id: GameId): Promise<boolean> {
    const games = await this.getAllGames();
    return games.some(g => g.id.value === id.value);
  }

  private async getAllGames(): Promise<GameState[]> {
    const stored = localStorage.getItem(this.storageKey);
    if (!stored) {
      return [];
    }
    
    try {
      return JSON.parse(stored);
    } catch {
      return [];
    }
  }
}