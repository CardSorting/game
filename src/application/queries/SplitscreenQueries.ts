import { SplitscreenState } from '../../domain/entities/SplitscreenState';
import { DeviceType } from '../../domain/services/SplitscreenLayoutService';

export interface Query {
  readonly type: string;
  readonly timestamp: number;
}

export class GetSplitscreenStateQuery implements Query {
  readonly type = 'GetSplitscreenState';
  readonly timestamp: number;

  constructor(
    public readonly aggregateId: string
  ) {
    this.timestamp = Date.now();
  }
}

export class GetSplitscreenLayoutQuery implements Query {
  readonly type = 'GetSplitscreenLayout';
  readonly timestamp: number;

  constructor(
    public readonly aggregateId: string
  ) {
    this.timestamp = Date.now();
  }
}

export class GetOptimalLayoutForDeviceQuery implements Query {
  readonly type = 'GetOptimalLayoutForDevice';
  readonly timestamp: number;

  constructor(
    public readonly aggregateId: string,
    public readonly deviceType: DeviceType,
    public readonly viewportWidth: number,
    public readonly viewportHeight: number
  ) {
    this.timestamp = Date.now();
  }
}

export class IsSplitscreenActiveQuery implements Query {
  readonly type = 'IsSplitscreenActive';
  readonly timestamp: number;

  constructor(
    public readonly aggregateId: string
  ) {
    this.timestamp = Date.now();
  }
}

export class GetSplitscreenHistoryQuery implements Query {
  readonly type = 'GetSplitscreenHistory';
  readonly timestamp: number;

  constructor(
    public readonly aggregateId: string,
    public readonly limit?: number
  ) {
    this.timestamp = Date.now();
  }
}

export class ValidateLayoutQuery implements Query {
  readonly type = 'ValidateLayout';
  readonly timestamp: number;

  constructor(
    public readonly aggregateId: string,
    public readonly viewportWidth: number,
    public readonly viewportHeight: number
  ) {
    this.timestamp = Date.now();
  }
}

export type SplitscreenQuery = 
  | GetSplitscreenStateQuery
  | GetSplitscreenLayoutQuery
  | GetOptimalLayoutForDeviceQuery
  | IsSplitscreenActiveQuery
  | GetSplitscreenHistoryQuery
  | ValidateLayoutQuery;

// Query Result Types
export interface SplitscreenStateResult {
  state: SplitscreenState | null;
  isActive: boolean;
  lastUpdated: number;
}

export interface SplitscreenLayoutResult {
  layout: SplitscreenState | null;
  isValid: boolean;
  errors?: string[];
}

export interface OptimalLayoutResult {
  layout: SplitscreenState;
  confidence: number;
  deviceType: DeviceType;
  recommendations?: string[];
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export interface SplitscreenHistoryResult {
  history: SplitscreenState[];
  total: number;
  hasMore: boolean;
}