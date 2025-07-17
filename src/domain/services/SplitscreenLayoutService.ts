import { SplitscreenStateEntity, SplitscreenState, ViewportDimensions } from '../entities/SplitscreenState';
import { LayoutConfiguration } from '../value-objects/LayoutConfiguration';

export interface ISplitscreenLayoutService {
  calculateLayout(
    entity: SplitscreenStateEntity,
    configuration: LayoutConfiguration
  ): SplitscreenState;
  
  validateLayout(state: SplitscreenState, viewport: ViewportDimensions): boolean;
  
  optimizeForDevice(
    state: SplitscreenState,
    viewport: ViewportDimensions,
    deviceType: DeviceType
  ): SplitscreenState;
}

export enum DeviceType {
  Mobile = 'mobile',
  Tablet = 'tablet',
  Desktop = 'desktop'
}

export class SplitscreenLayoutService implements ISplitscreenLayoutService {
  
  calculateLayout(
    entity: SplitscreenStateEntity,
    configuration: LayoutConfiguration
  ): SplitscreenState {
    const viewport = entity.viewportDimensions;
    const isLandscape = viewport.width > viewport.height;
    
    if (isLandscape) {
      return this.calculateLandscapeLayout(entity, configuration);
    } else {
      return this.calculatePortraitLayout(entity, configuration);
    }
  }
  
  private calculateLandscapeLayout(
    entity: SplitscreenStateEntity,
    configuration: LayoutConfiguration
  ): SplitscreenState {
    const { width, height } = entity.viewportDimensions;
    const padding = configuration.padding;
    
    // Reserve space for controls (typically 30-40% of width)
    const controlsWidth = Math.max(
      configuration.controlsMinSize.width,
      Math.min(width * 0.4, width - configuration.minCanvasSize.width)
    );
    
    const availableCanvasWidth = width - controlsWidth - padding.horizontal;
    const availableCanvasHeight = height - padding.vertical;
    
    const canvasSize = configuration.calculateOptimalCanvasSize(
      availableCanvasWidth,
      availableCanvasHeight
    );
    
    // Center canvas vertically
    const canvasY = (height - canvasSize.height) / 2;
    
    return {
      ...entity.state,
      isActive: true,
      orientation: 'landscape',
      canvasPosition: {
        x: padding.left,
        y: canvasY,
        width: canvasSize.width,
        height: canvasSize.height
      },
      controlsPosition: {
        x: padding.left + canvasSize.width + padding.right,
        y: padding.top,
        width: controlsWidth,
        height: height - padding.vertical
      },
      canvasSize: {
        width: canvasSize.width,
        height: canvasSize.height
      },
      controlsSize: {
        width: controlsWidth,
        height: height - padding.vertical
      },
      timestamp: Date.now()
    };
  }
  
  private calculatePortraitLayout(
    entity: SplitscreenStateEntity,
    configuration: LayoutConfiguration
  ): SplitscreenState {
    const { width, height } = entity.viewportDimensions;
    const padding = configuration.padding;
    
    // Reserve space for controls (typically 30-40% of height)
    const controlsHeight = Math.max(
      configuration.controlsMinSize.height,
      Math.min(height * 0.4, height - configuration.minCanvasSize.height)
    );
    
    const availableCanvasWidth = width - padding.horizontal;
    const availableCanvasHeight = height - controlsHeight - padding.vertical;
    
    const canvasSize = configuration.calculateOptimalCanvasSize(
      availableCanvasWidth,
      availableCanvasHeight
    );
    
    // Center canvas horizontally
    const canvasX = (width - canvasSize.width) / 2;
    
    return {
      ...entity.state,
      isActive: true,
      orientation: 'portrait',
      canvasPosition: {
        x: canvasX,
        y: padding.top,
        width: canvasSize.width,
        height: canvasSize.height
      },
      controlsPosition: {
        x: padding.left,
        y: padding.top + canvasSize.height + padding.bottom,
        width: width - padding.horizontal,
        height: controlsHeight
      },
      canvasSize: {
        width: canvasSize.width,
        height: canvasSize.height
      },
      controlsSize: {
        width: width - padding.horizontal,
        height: controlsHeight
      },
      timestamp: Date.now()
    };
  }
  
  validateLayout(state: SplitscreenState, viewport: ViewportDimensions): boolean {
    const { canvasPosition, controlsPosition } = state;
    
    // Check if canvas and controls fit within viewport
    const canvasFitsHorizontally = canvasPosition.x + canvasPosition.width <= viewport.width;
    const canvasFitsVertically = canvasPosition.y + canvasPosition.height <= viewport.height;
    
    const controlsFitsHorizontally = controlsPosition.x + controlsPosition.width <= viewport.width;
    const controlsFitsVertically = controlsPosition.y + controlsPosition.height <= viewport.height;
    
    // Check for overlap
    const noOverlap = this.checkNoOverlap(canvasPosition, controlsPosition);
    
    return canvasFitsHorizontally && canvasFitsVertically && 
           controlsFitsHorizontally && controlsFitsVertically && 
           noOverlap;
  }
  
  private checkNoOverlap(canvas: any, controls: any): boolean {
    return !(canvas.x < controls.x + controls.width &&
             canvas.x + canvas.width > controls.x &&
             canvas.y < controls.y + controls.height &&
             canvas.y + canvas.height > controls.y);
  }
  
  optimizeForDevice(
    state: SplitscreenState,
    viewport: ViewportDimensions,
    deviceType: DeviceType
  ): SplitscreenState {
    switch (deviceType) {
      case DeviceType.Mobile:
        return this.optimizeForMobile(state, viewport);
      case DeviceType.Tablet:
        return this.optimizeForTablet(state, viewport);
      case DeviceType.Desktop:
        return this.optimizeForDesktop(state, viewport);
      default:
        return state;
    }
  }
  
  private optimizeForMobile(state: SplitscreenState, viewport: ViewportDimensions): SplitscreenState {
    // Mobile-specific optimizations
    const scaleFactor = viewport.devicePixelRatio || 1;
    const adjustedCanvas = {
      ...state.canvasPosition,
      width: state.canvasPosition.width * scaleFactor,
      height: state.canvasPosition.height * scaleFactor
    };
    
    return {
      ...state,
      canvasPosition: adjustedCanvas
    };
  }
  
  private optimizeForTablet(state: SplitscreenState, viewport: ViewportDimensions): SplitscreenState {
    // Tablet-specific optimizations
    return state;
  }
  
  private optimizeForDesktop(state: SplitscreenState, viewport: ViewportDimensions): SplitscreenState {
    // Desktop-specific optimizations
    return state;
  }
}