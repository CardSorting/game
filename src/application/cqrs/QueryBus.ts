export interface Query {
  readonly type: string;
}

export interface QueryHandler<T extends Query, R> {
  execute(query: T): Promise<R>;
}

export interface QueryBus {
  register<T extends Query, R>(
    queryType: string,
    handler: QueryHandler<T, R>
  ): void;
  execute<T extends Query, R>(query: T): Promise<R>;
}

export class InMemoryQueryBus implements QueryBus {
  private handlers = new Map<string, QueryHandler<any, any>>();

  register<T extends Query, R>(
    queryType: string,
    handler: QueryHandler<T, R>
  ): void {
    this.handlers.set(queryType, handler);
  }

  async execute<T extends Query, R>(query: T): Promise<R> {
    const handler = this.handlers.get(query.type);
    if (!handler) {
      throw new Error(`No handler registered for query type: ${query.type}`);
    }
    return handler.execute(query);
  }
}

