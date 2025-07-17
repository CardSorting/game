import { Game, GameId } from '../../domain/entities/Game';
import { GameRepository } from '../../domain/repositories/GameRepository';

export class MockGameRepository extends GameRepository {
  private games = new Map<string, Game>();

  async save(game: Game): Promise<void> {
    this.games.set(game.id.value, game);
  }

  async findById(id: GameId): Promise<Game | null> {
    return this.games.get(id.value) || null;
  }

  async findByName(name: string): Promise<Game | null> {
    for (const game of this.games.values()) {
      if (game.name === name) {
        return game;
      }
    }
    return null;
  }

  async findAll(): Promise<Game[]> {
    return Array.from(this.games.values());
  }

  async delete(id: GameId): Promise<void> {
    this.games.delete(id.value);
  }

  async exists(id: GameId): Promise<boolean> {
    return this.games.has(id.value);
  }

  // Test helpers
  clear(): void {
    this.games.clear();
  }

  size(): number {
    return this.games.size;
  }
}