import { ViewportDimensions } from '../../domain/entities/SplitscreenState';
import { LayoutConfiguration } from '../../domain/value-objects/LayoutConfiguration';
import { DeviceType } from '../../domain/services/SplitscreenLayoutService';

export interface Command {
  readonly type: string;
  readonly timestamp: number;
  readonly aggregateId: string;
}

export class ActivateSplitscreenCommand implements Command {
  readonly type = 'ActivateSplitscreen';
  readonly timestamp: number;

  constructor(
    public readonly aggregateId: string,
    public readonly viewportDimensions: ViewportDimensions,
    public readonly configuration?: LayoutConfiguration,
    public readonly deviceType?: DeviceType
  ) {
    this.timestamp = Date.now();
  }
}

export class DeactivateSplitscreenCommand implements Command {
  readonly type = 'DeactivateSplitscreen';
  readonly timestamp: number;

  constructor(
    public readonly aggregateId: string
  ) {
    this.timestamp = Date.now();
  }
}

export class UpdateSplitscreenLayoutCommand implements Command {
  readonly type = 'UpdateSplitscreenLayout';
  readonly timestamp: number;

  constructor(
    public readonly aggregateId: string,
    public readonly viewportDimensions: ViewportDimensions,
    public readonly configuration?: LayoutConfiguration,
    public readonly deviceType?: DeviceType
  ) {
    this.timestamp = Date.now();
  }
}

export class OptimizeSplitscreenForDeviceCommand implements Command {
  readonly type = 'OptimizeSplitscreenForDevice';
  readonly timestamp: number;

  constructor(
    public readonly aggregateId: string,
    public readonly deviceType: DeviceType,
    public readonly viewportDimensions: ViewportDimensions
  ) {
    this.timestamp = Date.now();
  }
}

export class ValidateSplitscreenLayoutCommand implements Command {
  readonly type = 'ValidateSplitscreenLayout';
  readonly timestamp: number;

  constructor(
    public readonly aggregateId: string,
    public readonly viewportDimensions: ViewportDimensions
  ) {
    this.timestamp = Date.now();
  }
}

export type SplitscreenCommand = 
  | ActivateSplitscreenCommand
  | DeactivateSplitscreenCommand
  | UpdateSplitscreenLayoutCommand
  | OptimizeSplitscreenForDeviceCommand
  | ValidateSplitscreenLayoutCommand;