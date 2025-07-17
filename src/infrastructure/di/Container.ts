export type Constructor<T = {}> = new (...args: any[]) => T;
export type ServiceIdentifier<T = any> = Constructor<T> | string | symbol;

export interface ServiceDescriptor<T = any> {
  identifier: ServiceIdentifier<T>;
  factory: () => T;
  singleton?: boolean;
  dependencies?: ServiceIdentifier[];
}

export class Container {
  private services = new Map<ServiceIdentifier, ServiceDescriptor>();
  private instances = new Map<ServiceIdentifier, any>();

  register<T>(descriptor: ServiceDescriptor<T>): void {
    this.services.set(descriptor.identifier, descriptor);
  }

  registerSingleton<T>(
    identifier: ServiceIdentifier<T>,
    factory: () => T,
    dependencies?: ServiceIdentifier[]
  ): void {
    this.register({
      identifier,
      factory,
      singleton: true,
      dependencies
    });
  }

  registerTransient<T>(
    identifier: ServiceIdentifier<T>,
    factory: () => T,
    dependencies?: ServiceIdentifier[]
  ): void {
    this.register({
      identifier,
      factory,
      singleton: false,
      dependencies
    });
  }

  resolve<T>(identifier: ServiceIdentifier<T>): T {
    const descriptor = this.services.get(identifier);
    if (!descriptor) {
      throw new Error(`Service not registered: ${String(identifier)}`);
    }

    if (descriptor.singleton && this.instances.has(identifier)) {
      return this.instances.get(identifier);
    }

    const instance = descriptor.factory();

    if (descriptor.singleton) {
      this.instances.set(identifier, instance);
    }

    return instance;
  }

  has(identifier: ServiceIdentifier): boolean {
    return this.services.has(identifier);
  }

  clear(): void {
    this.services.clear();
    this.instances.clear();
  }
}