import { GameState } from '../../domain/entities/Game';

export interface GetAllGamesQuery {
  readonly type: 'GetAllGamesQuery';
  readonly limit?: number;
  readonly offset?: number;
  readonly sortBy?: 'name' | 'createdAt' | 'lastPlayedAt';
  readonly sortOrder?: 'asc' | 'desc';
}

export interface GetAllGamesResult {
  readonly success: boolean;
  readonly games: GameState[];
  readonly total: number;
  readonly error?: string;
}

export abstract class GetAllGamesQueryHandler {
  abstract execute(query: GetAllGamesQuery): Promise<GetAllGamesResult>;
}