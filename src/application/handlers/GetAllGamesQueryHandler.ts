import { GetAllGamesQueryHandler, GetAllGamesQuery, GetAllGamesResult } from '../queries/GetAllGamesQuery';
import { GameRepository } from '../../domain/repositories/GameRepository';

export class GetAllGamesQueryHandlerImpl extends GetAllGamesQueryHandler {
  constructor(private readonly gameRepository: GameRepository) {
    super();
  }

  async execute(query: GetAllGamesQuery): Promise<GetAllGamesResult> {
    try {
      const games = await this.gameRepository.findAll();
      
      let gameStates = games.map(game => game.toState());
      
      // Apply sorting
      if (query.sortBy) {
        gameStates = this.sortGames(gameStates, query.sortBy, query.sortOrder || 'asc');
      }
      
      // Apply pagination
      const total = gameStates.length;
      const offset = query.offset || 0;
      const limit = query.limit || total;
      
      gameStates = gameStates.slice(offset, offset + limit);

      return {
        success: true,
        games: gameStates,
        total
      };
    } catch (error) {
      return {
        success: false,
        games: [],
        total: 0,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  private sortGames(games: any[], sortBy: string, sortOrder: 'asc' | 'desc'): any[] {
    return games.sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];
      
      if (sortBy === 'createdAt' || sortBy === 'lastPlayedAt') {
        aValue = new Date(aValue);
        bValue = new Date(bValue);
      }
      
      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
  }
}