import { GameId, GameState } from '../../domain/entities/Game';

export interface GetGameQuery {
  readonly type: 'GetGameQuery';
  readonly gameId: GameId;
}

export interface GetGameResult {
  readonly success: boolean;
  readonly game?: GameState;
  readonly error?: string;
}

export abstract class GetGameQueryHandler {
  abstract execute(query: GetGameQuery): Promise<GetGameResult>;
}