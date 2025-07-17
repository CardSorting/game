// Removed inversify import
import { 
  SplitscreenQuery,
  GetSplitscreenStateQuery,
  GetSplitscreenLayoutQuery,
  GetOptimalLayoutForDeviceQuery,
  IsSplitscreenActiveQuery,
  GetSplitscreenHistoryQuery,
  ValidateLayoutQuery,
  SplitscreenStateResult,
  SplitscreenLayoutResult,
  OptimalLayoutResult,
  ValidationResult,
  SplitscreenHistoryResult
} from '../queries/SplitscreenQueries';
import { SplitscreenStateEntity, ViewportDimensions } from '../../domain/entities/SplitscreenState';
import { LayoutConfiguration } from '../../domain/value-objects/LayoutConfiguration';
import { ISplitscreenLayoutService, DeviceType } from '../../domain/services/SplitscreenLayoutService';
import { ISplitscreenRepository } from '../../domain/repositories/ISplitscreenRepository';

export interface ISplitscreenQueryService {
  execute(query: SplitscreenQuery): Promise<any>;
}

export class SplitscreenQueryService implements ISplitscreenQueryService {
  
  constructor(
    private readonly repository: ISplitscreenRepository,
    private readonly layoutService: ISplitscreenLayoutService
  ) {}

  async execute(query: SplitscreenQuery): Promise<any> {
    if (query.type === 'GetSplitscreenState') {
      return await this.handleGetSplitscreenState(query as GetSplitscreenStateQuery);
    } else if (query.type === 'GetSplitscreenLayout') {
      return await this.handleGetSplitscreenLayout(query as GetSplitscreenLayoutQuery);
    } else if (query.type === 'GetOptimalLayoutForDevice') {
      return await this.handleGetOptimalLayoutForDevice(query as GetOptimalLayoutForDeviceQuery);
    } else if (query.type === 'IsSplitscreenActive') {
      return await this.handleIsSplitscreenActive(query as IsSplitscreenActiveQuery);
    } else if (query.type === 'GetSplitscreenHistory') {
      return await this.handleGetSplitscreenHistory(query as GetSplitscreenHistoryQuery);
    } else if (query.type === 'ValidateLayout') {
      return await this.handleValidateLayout(query as ValidateLayoutQuery);
    } else {
      throw new Error(`Unknown query type: ${(query as any).type}`);
    }
  }

  private async handleGetSplitscreenState(
    query: GetSplitscreenStateQuery
  ): Promise<SplitscreenStateResult> {
    const entity = await this.repository.findById(query.aggregateId);
    
    if (!entity) {
      return {
        state: null,
        isActive: false,
        lastUpdated: 0
      };
    }

    return {
      state: entity.state,
      isActive: entity.isActive,
      lastUpdated: entity.state.timestamp
    };
  }

  private async handleGetSplitscreenLayout(
    query: GetSplitscreenLayoutQuery
  ): Promise<SplitscreenLayoutResult> {
    const entity = await this.repository.findById(query.aggregateId);
    
    if (!entity) {
      return {
        layout: null,
        isValid: false,
        errors: ['Splitscreen entity not found']
      };
    }

    const isValid = this.layoutService.validateLayout(entity.state, entity.viewportDimensions);

    return {
      layout: entity.state,
      isValid,
      errors: isValid ? [] : ['Layout validation failed']
    };
  }

  private async handleGetOptimalLayoutForDevice(
    query: GetOptimalLayoutForDeviceQuery
  ): Promise<OptimalLayoutResult> {
    const viewportDimensions: ViewportDimensions = {
      width: query.viewportWidth,
      height: query.viewportHeight,
      devicePixelRatio: window.devicePixelRatio || 1
    };

    // Create a temporary entity for layout calculation
    const tempEntity = new SplitscreenStateEntity(
      query.aggregateId,
      {
        isActive: false,
        orientation: query.viewportWidth > query.viewportHeight ? 'landscape' : 'portrait',
        canvasPosition: { x: 0, y: 0, width: 0, height: 0 },
        controlsPosition: { x: 0, y: 0, width: 0, height: 0 },
        canvasSize: { width: 0, height: 0 },
        controlsSize: { width: 0, height: 0 },
        timestamp: Date.now()
      },
      viewportDimensions
    );

    const configuration = LayoutConfiguration.default();
    const layout = this.layoutService.calculateLayout(tempEntity, configuration);
    const optimizedLayout = this.layoutService.optimizeForDevice(
      layout,
      viewportDimensions,
      query.deviceType
    );

    const isValid = this.layoutService.validateLayout(optimizedLayout, viewportDimensions);

    return {
      layout: optimizedLayout,
      confidence: isValid ? 1.0 : 0.5,
      deviceType: query.deviceType,
      recommendations: this.generateRecommendations(optimizedLayout, query.deviceType)
    };
  }

  private async handleIsSplitscreenActive(
    query: IsSplitscreenActiveQuery
  ): Promise<boolean> {
    const entity = await this.repository.findById(query.aggregateId);
    return entity?.isActive ?? false;
  }

  private async handleGetSplitscreenHistory(
    query: GetSplitscreenHistoryQuery
  ): Promise<SplitscreenHistoryResult> {
    const history = await this.repository.getHistory(query.aggregateId, query.limit);
    
    return {
      history: history.map(entity => entity.state),
      total: history.length,
      hasMore: query.limit ? history.length === query.limit : false
    };
  }

  private async handleValidateLayout(
    query: ValidateLayoutQuery
  ): Promise<ValidationResult> {
    const entity = await this.repository.findById(query.aggregateId);
    
    if (!entity) {
      return {
        isValid: false,
        errors: ['Splitscreen entity not found'],
        warnings: []
      };
    }

    const viewportDimensions: ViewportDimensions = {
      width: query.viewportWidth,
      height: query.viewportHeight,
      devicePixelRatio: window.devicePixelRatio || 1
    };

    const isValid = this.layoutService.validateLayout(entity.state, viewportDimensions);
    
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!isValid) {
      errors.push('Layout does not fit within viewport dimensions');
    }

    // Check for potential issues
    if (entity.state.canvasSize.width < 200) {
      warnings.push('Canvas width is very small, consider landscape orientation');
    }

    if (entity.state.controlsSize.height < 100) {
      warnings.push('Controls area is very small, may be difficult to use');
    }

    return {
      isValid,
      errors,
      warnings
    };
  }

  private generateRecommendations(layout: any, deviceType: DeviceType): string[] {
    const recommendations: string[] = [];

    switch (deviceType) {
      case DeviceType.Mobile:
        if (layout.orientation === 'portrait') {
          recommendations.push('Consider rotating to landscape for better gaming experience');
        }
        recommendations.push('Ensure haptic feedback is enabled for better mobile interaction');
        break;
      
      case DeviceType.Tablet:
        recommendations.push('Take advantage of larger screen by increasing canvas size');
        break;
      
      case DeviceType.Desktop:
        recommendations.push('Use keyboard shortcuts for better control');
        recommendations.push('Consider windowed mode for multitasking');
        break;
    }

    return recommendations;
  }
}
