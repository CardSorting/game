import { injectable } from 'inversify';
import { SplitscreenDomainEvent } from '../../domain/events/SplitscreenEvents';

export interface IEventBus {
  publish(event: SplitscreenDomainEvent): Promise<void>;
  subscribe(eventType: string, handler: EventHandler): void;
  unsubscribe(eventType: string, handler: EventHandler): void;
  clear(): void;
}

export type EventHandler = (event: SplitscreenDomainEvent) => void | Promise<void>;

@injectable()
export class SplitscreenEventBus implements IEventBus {
  private handlers: Map<string, EventHandler[]> = new Map();
  private eventHistory: SplitscreenDomainEvent[] = [];
  private readonly maxHistorySize = 100;

  async publish(event: SplitscreenDomainEvent): Promise<void> {
    try {
      // Add to history
      this.eventHistory.unshift(event);
      if (this.eventHistory.length > this.maxHistorySize) {
        this.eventHistory.pop();
      }

      // Get handlers for this event type
      const handlers = this.handlers.get(event.eventType) || [];
      
      // Execute all handlers
      const promises = handlers.map(handler => {
        try {
          return Promise.resolve(handler(event));
        } catch (error) {
          console.error(`Error in event handler for ${event.eventType}:`, error);
          return Promise.resolve();
        }
      });

      await Promise.all(promises);
    } catch (error) {
      console.error('Error publishing event:', error);
    }
  }

  subscribe(eventType: string, handler: EventHandler): void {
    if (!this.handlers.has(eventType)) {
      this.handlers.set(eventType, []);
    }
    
    const handlers = this.handlers.get(eventType)!;
    if (!handlers.includes(handler)) {
      handlers.push(handler);
    }
  }

  unsubscribe(eventType: string, handler: EventHandler): void {
    const handlers = this.handlers.get(eventType);
    if (handlers) {
      const index = handlers.indexOf(handler);
      if (index > -1) {
        handlers.splice(index, 1);
      }
    }
  }

  clear(): void {
    this.handlers.clear();
    this.eventHistory = [];
  }

  getEventHistory(): SplitscreenDomainEvent[] {
    return [...this.eventHistory];
  }

  getSubscriberCount(eventType: string): number {
    return this.handlers.get(eventType)?.length || 0;
  }

  getAllEventTypes(): string[] {
    return Array.from(this.handlers.keys());
  }
}