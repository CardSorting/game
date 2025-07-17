import { SplitscreenState } from '../entities/SplitscreenState';

export interface DomainEvent {
  readonly id: string;
  readonly timestamp: number;
  readonly aggregateId: string;
  readonly eventType: string;
}

export class SplitscreenActivatedEvent implements DomainEvent {
  readonly id: string;
  readonly timestamp: number;
  readonly aggregateId: string;
  readonly eventType = 'SplitscreenActivated';

  constructor(
    aggregateId: string,
    public readonly state: SplitscreenState,
    public readonly previousState?: SplitscreenState
  ) {
    this.id = crypto.randomUUID();
    this.timestamp = Date.now();
    this.aggregateId = aggregateId;
  }
}

export class SplitscreenDeactivatedEvent implements DomainEvent {
  readonly id: string;
  readonly timestamp: number;
  readonly aggregateId: string;
  readonly eventType = 'SplitscreenDeactivated';

  constructor(
    aggregateId: string,
    public readonly previousState: SplitscreenState
  ) {
    this.id = crypto.randomUUID();
    this.timestamp = Date.now();
    this.aggregateId = aggregateId;
  }
}

export class SplitscreenLayoutChangedEvent implements DomainEvent {
  readonly id: string;
  readonly timestamp: number;
  readonly aggregateId: string;
  readonly eventType = 'SplitscreenLayoutChanged';

  constructor(
    aggregateId: string,
    public readonly newState: SplitscreenState,
    public readonly previousState: SplitscreenState,
    public readonly reason: LayoutChangeReason
  ) {
    this.id = crypto.randomUUID();
    this.timestamp = Date.now();
    this.aggregateId = aggregateId;
  }
}

export class SplitscreenErrorEvent implements DomainEvent {
  readonly id: string;
  readonly timestamp: number;
  readonly aggregateId: string;
  readonly eventType = 'SplitscreenError';

  constructor(
    aggregateId: string,
    public readonly error: SplitscreenError,
    public readonly context?: any
  ) {
    this.id = crypto.randomUUID();
    this.timestamp = Date.now();
    this.aggregateId = aggregateId;
  }
}

export enum LayoutChangeReason {
  OrientationChanged = 'OrientationChanged',
  ViewportResized = 'ViewportResized',
  UserTriggered = 'UserTriggered',
  DeviceTypeChanged = 'DeviceTypeChanged',
  ConfigurationUpdated = 'ConfigurationUpdated'
}

export enum SplitscreenError {
  InvalidViewportDimensions = 'InvalidViewportDimensions',
  LayoutValidationFailed = 'LayoutValidationFailed',
  InsufficientSpace = 'InsufficientSpace',
  UnsupportedDevice = 'UnsupportedDevice',
  ConfigurationError = 'ConfigurationError'
}

export type SplitscreenDomainEvent = 
  | SplitscreenActivatedEvent
  | SplitscreenDeactivatedEvent
  | SplitscreenLayoutChangedEvent
  | SplitscreenErrorEvent;