export interface Command {
  readonly type: string;
}

export interface CommandHandler<T extends Command, R> {
  execute(command: T): Promise<R>;
}

export interface CommandBus {
  register<T extends Command, R>(
    commandType: string,
    handler: CommandHandler<T, R>
  ): void;
  execute<T extends Command, R>(command: T): Promise<R>;
}

export class InMemoryCommandBus implements CommandBus {
  private handlers = new Map<string, CommandHandler<any, any>>();

  register<T extends Command, R>(
    commandType: string,
    handler: CommandHandler<T, R>
  ): void {
    this.handlers.set(commandType, handler);
  }

  async execute<T extends Command, R>(command: T): Promise<R> {
    const handler = this.handlers.get(command.type);
    if (!handler) {
      throw new Error(`No handler registered for command type: ${command.type}`);
    }
    return handler.execute(command);
  }
}

