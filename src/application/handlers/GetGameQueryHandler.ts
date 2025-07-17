import { GetGameQueryHandler, GetGameQuery, GetGameResult } from '../queries/GetGameQuery';
import { GameRepository } from '../../domain/repositories/GameRepository';

export class GetGameQueryHandlerImpl extends GetGameQueryHandler {
  constructor(private readonly gameRepository: GameRepository) {
    super();
  }

  async execute(query: GetGameQuery): Promise<GetGameResult> {
    try {
      const game = await this.gameRepository.findById(query.gameId);
      
      if (!game) {
        return {
          success: false,
          error: 'Game not found'
        };
      }

      return {
        success: true,
        game: game.toState()
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }
}