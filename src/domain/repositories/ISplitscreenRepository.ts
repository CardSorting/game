import { SplitscreenStateEntity } from '../entities/SplitscreenState';

export interface ISplitscreenRepository {
  findById(id: string): Promise<SplitscreenStateEntity | null>;
  save(entity: SplitscreenStateEntity): Promise<void>;
  delete(id: string): Promise<void>;
  getHistory(id: string, limit?: number): Promise<SplitscreenStateEntity[]>;
  exists(id: string): Promise<boolean>;
}