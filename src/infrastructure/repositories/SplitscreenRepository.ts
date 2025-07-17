import { injectable } from 'inversify';
import { ISplitscreenRepository } from '../../domain/repositories/ISplitscreenRepository';
import { SplitscreenStateEntity, SplitscreenState, ViewportDimensions } from '../../domain/entities/SplitscreenState';

interface SplitscreenStorageData {
  id: string;
  state: SplitscreenState;
  viewportDimensions: ViewportDimensions;
  version: number;
  createdAt: number;
  updatedAt: number;
}

@injectable()
export class SplitscreenRepository implements ISplitscreenRepository {
  private readonly storageKey = 'splitscreen_states';
  private readonly historyKey = 'splitscreen_history';
  private readonly maxHistorySize = 50;

  async findById(id: string): Promise<SplitscreenStateEntity | null> {
    try {
      const data = this.getStorageData();
      const entityData = data[id];
      
      if (!entityData) {
        return null;
      }

      return new SplitscreenStateEntity(
        entityData.id,
        entityData.state,
        entityData.viewportDimensions
      );
    } catch (error) {
      console.error('Error retrieving splitscreen entity:', error);
      return null;
    }
  }

  async save(entity: SplitscreenStateEntity): Promise<void> {
    try {
      const data = this.getStorageData();
      const now = Date.now();
      
      const entityData: SplitscreenStorageData = {
        id: entity.id,
        state: entity.state,
        viewportDimensions: entity.viewportDimensions,
        version: (data[entity.id]?.version || 0) + 1,
        createdAt: data[entity.id]?.createdAt || now,
        updatedAt: now
      };

      data[entity.id] = entityData;
      this.setStorageData(data);

      // Save to history
      await this.saveToHistory(entity);
    } catch (error) {
      console.error('Error saving splitscreen entity:', error);
      throw new Error('Failed to save splitscreen state');
    }
  }

  async delete(id: string): Promise<void> {
    try {
      const data = this.getStorageData();
      delete data[id];
      this.setStorageData(data);
    } catch (error) {
      console.error('Error deleting splitscreen entity:', error);
      throw new Error('Failed to delete splitscreen state');
    }
  }

  async getHistory(id: string, limit?: number): Promise<SplitscreenStateEntity[]> {
    try {
      const historyData = this.getHistoryData();
      const entityHistory = historyData[id] || [];
      
      // Sort by timestamp descending
      const sortedHistory = entityHistory.sort((a, b) => b.updatedAt - a.updatedAt);
      
      // Apply limit if specified
      const limitedHistory = limit ? sortedHistory.slice(0, limit) : sortedHistory;
      
      return limitedHistory.map(data => new SplitscreenStateEntity(
        data.id,
        data.state,
        data.viewportDimensions
      ));
    } catch (error) {
      console.error('Error retrieving splitscreen history:', error);
      return [];
    }
  }

  async exists(id: string): Promise<boolean> {
    try {
      const data = this.getStorageData();
      return id in data;
    } catch (error) {
      console.error('Error checking splitscreen entity existence:', error);
      return false;
    }
  }

  private getStorageData(): Record<string, SplitscreenStorageData> {
    try {
      const data = localStorage.getItem(this.storageKey);
      return data ? JSON.parse(data) : {};
    } catch (error) {
      console.error('Error parsing storage data:', error);
      return {};
    }
  }

  private setStorageData(data: Record<string, SplitscreenStorageData>): void {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(data));
    } catch (error) {
      console.error('Error setting storage data:', error);
      throw new Error('Failed to persist splitscreen state');
    }
  }

  private getHistoryData(): Record<string, SplitscreenStorageData[]> {
    try {
      const data = localStorage.getItem(this.historyKey);
      return data ? JSON.parse(data) : {};
    } catch (error) {
      console.error('Error parsing history data:', error);
      return {};
    }
  }

  private setHistoryData(data: Record<string, SplitscreenStorageData[]>): void {
    try {
      localStorage.setItem(this.historyKey, JSON.stringify(data));
    } catch (error) {
      console.error('Error setting history data:', error);
      // Don't throw here as history is not critical
    }
  }

  private async saveToHistory(entity: SplitscreenStateEntity): Promise<void> {
    try {
      const historyData = this.getHistoryData();
      const entityHistory = historyData[entity.id] || [];
      
      const now = Date.now();
      const historyEntry: SplitscreenStorageData = {
        id: entity.id,
        state: entity.state,
        viewportDimensions: entity.viewportDimensions,
        version: 1,
        createdAt: now,
        updatedAt: now
      };

      entityHistory.unshift(historyEntry);
      
      // Keep only the latest entries
      if (entityHistory.length > this.maxHistorySize) {
        entityHistory.splice(this.maxHistorySize);
      }

      historyData[entity.id] = entityHistory;
      this.setHistoryData(historyData);
    } catch (error) {
      console.error('Error saving to history:', error);
      // Don't throw here as history is not critical
    }
  }

  // Utility methods for cleanup and maintenance
  async cleanup(): Promise<void> {
    try {
      const cutoff = Date.now() - (7 * 24 * 60 * 60 * 1000); // 7 days
      const data = this.getStorageData();
      
      Object.keys(data).forEach(key => {
        if (data[key].updatedAt < cutoff) {
          delete data[key];
        }
      });
      
      this.setStorageData(data);
    } catch (error) {
      console.error('Error during cleanup:', error);
    }
  }

  async getStorageStats(): Promise<{
    totalEntities: number;
    totalSize: number;
    oldestEntry: number;
    newestEntry: number;
  }> {
    try {
      const data = this.getStorageData();
      const entries = Object.values(data);
      
      return {
        totalEntities: entries.length,
        totalSize: JSON.stringify(data).length,
        oldestEntry: Math.min(...entries.map(e => e.createdAt)),
        newestEntry: Math.max(...entries.map(e => e.updatedAt))
      };
    } catch (error) {
      console.error('Error getting storage stats:', error);
      return {
        totalEntities: 0,
        totalSize: 0,
        oldestEntry: 0,
        newestEntry: 0
      };
    }
  }
}