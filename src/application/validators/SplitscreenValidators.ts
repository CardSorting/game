import { ViewportDimensions } from '../../domain/entities/SplitscreenState';
import { LayoutConfiguration } from '../../domain/value-objects/LayoutConfiguration';
import { DeviceType } from '../../domain/services/SplitscreenLayoutService';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export class SplitscreenValidators {
  
  static validateViewportDimensions(dimensions: ViewportDimensions): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    
    // Check minimum dimensions
    if (dimensions.width < 200) {
      errors.push('Viewport width must be at least 200px');
    }
    
    if (dimensions.height < 200) {
      errors.push('Viewport height must be at least 200px');
    }
    
    // Check device pixel ratio
    if (dimensions.devicePixelRatio < 0.5 || dimensions.devicePixelRatio > 5) {
      warnings.push('Unusual device pixel ratio detected');
    }
    
    // Check aspect ratio extremes
    const aspectRatio = dimensions.width / dimensions.height;
    if (aspectRatio < 0.5 || aspectRatio > 3) {
      warnings.push('Extreme aspect ratio may cause layout issues');
    }
    
    // Check for very small screens
    if (dimensions.width < 320 || dimensions.height < 320) {
      warnings.push('Very small screen detected - splitscreen may not be optimal');
    }
    
    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }
  
  static validateLayoutConfiguration(config: LayoutConfiguration): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    
    // Validate canvas size constraints
    if (config.minCanvasSize.width <= 0 || config.minCanvasSize.height <= 0) {
      errors.push('Minimum canvas size must be positive');
    }
    
    if (config.maxCanvasSize.width <= config.minCanvasSize.width ||
        config.maxCanvasSize.height <= config.minCanvasSize.height) {
      errors.push('Maximum canvas size must be larger than minimum');
    }
    
    // Validate controls size
    if (config.controlsMinSize.width <= 0 || config.controlsMinSize.height <= 0) {
      errors.push('Controls minimum size must be positive');
    }
    
    // Validate padding
    if (config.padding.horizontal < 0 || config.padding.vertical < 0) {
      errors.push('Padding values cannot be negative');
    }
    
    // Check for reasonable constraints
    if (config.minCanvasSize.width > 1920 || config.minCanvasSize.height > 1080) {
      warnings.push('Minimum canvas size is very large');
    }
    
    if (config.controlsMinSize.width > 400 || config.controlsMinSize.height > 300) {
      warnings.push('Controls minimum size is very large');
    }
    
    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }
  
  static validateDeviceTypeSupport(deviceType: DeviceType, dimensions: ViewportDimensions): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    
    switch (deviceType) {
      case DeviceType.Mobile:
        // Mobile specific validations
        if (dimensions.width > 768 && dimensions.height > 1024) {
          warnings.push('Large screen detected but configured as mobile');
        }
        
        if (dimensions.width < 320 || dimensions.height < 480) {
          warnings.push('Screen may be too small for optimal mobile experience');
        }
        break;
        
      case DeviceType.Tablet:
        // Tablet specific validations
        if (dimensions.width < 768 || dimensions.height < 600) {
          warnings.push('Screen may be too small for tablet configuration');
        }
        
        if (dimensions.width > 1366 || dimensions.height > 1024) {
          warnings.push('Screen may be too large for tablet configuration');
        }
        break;
        
      case DeviceType.Desktop:
        // Desktop specific validations
        if (dimensions.width < 1024 || dimensions.height < 768) {
          warnings.push('Screen may be too small for desktop configuration');
        }
        break;
        
      default:
        errors.push(`Unsupported device type: ${deviceType}`);
    }
    
    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }
  
  static validateSplitscreenCapability(
    dimensions: ViewportDimensions,
    deviceType: DeviceType,
    config: LayoutConfiguration
  ): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    
    // Check minimum space requirements
    const minRequiredWidth = config.minCanvasSize.width + config.controlsMinSize.width + config.padding.horizontal;
    const minRequiredHeight = config.minCanvasSize.height + config.controlsMinSize.height + config.padding.vertical;
    
    const isLandscape = dimensions.width > dimensions.height;
    
    if (isLandscape) {
      // Landscape mode: side-by-side layout
      if (dimensions.width < minRequiredWidth) {
        errors.push(`Insufficient width for splitscreen layout. Required: ${minRequiredWidth}px, Available: ${dimensions.width}px`);
      }
      
      if (dimensions.height < Math.max(config.minCanvasSize.height, config.controlsMinSize.height) + config.padding.vertical) {
        errors.push('Insufficient height for splitscreen layout in landscape mode');
      }
    } else {
      // Portrait mode: stacked layout
      if (dimensions.height < minRequiredHeight) {
        errors.push(`Insufficient height for splitscreen layout. Required: ${minRequiredHeight}px, Available: ${dimensions.height}px`);
      }
      
      if (dimensions.width < Math.max(config.minCanvasSize.width, config.controlsMinSize.width) + config.padding.horizontal) {
        errors.push('Insufficient width for splitscreen layout in portrait mode');
      }
    }
    
    // Device-specific capability checks
    if (deviceType === DeviceType.Mobile) {
      if (!isLandscape && dimensions.height < 600) {
        warnings.push('Portrait mode on small mobile screens may have cramped controls');
      }
      
      if (isLandscape && dimensions.width < 640) {
        warnings.push('Landscape mode on small mobile screens may have cramped layout');
      }
    }
    
    // Check for reasonable gaming experience
    const canvasArea = config.minCanvasSize.width * config.minCanvasSize.height;
    const totalArea = dimensions.width * dimensions.height;
    const canvasRatio = canvasArea / totalArea;
    
    if (canvasRatio < 0.3) {
      warnings.push('Canvas area is less than 30% of screen - gaming experience may be compromised');
    }
    
    if (canvasRatio > 0.8) {
      warnings.push('Canvas area is more than 80% of screen - controls may be too small');
    }
    
    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }
  
  static validateFullscreenSupport(): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    
    // Check if fullscreen API is available
    const element = document.documentElement;
    const hasFullscreenAPI = !!(
      element.requestFullscreen ||
      (element as any).webkitRequestFullscreen ||
      (element as any).msRequestFullscreen ||
      (element as any).mozRequestFullScreen
    );
    
    if (!hasFullscreenAPI) {
      errors.push('Fullscreen API is not supported in this browser');
    }
    
    // Check if we're in a secure context (required for some fullscreen features)
    if (typeof window !== 'undefined' && window.location.protocol !== 'https:' && window.location.hostname !== 'localhost') {
      warnings.push('Fullscreen features may be limited in non-secure contexts');
    }
    
    // Check for iframe restrictions
    if (typeof window !== 'undefined' && window.self !== window.top) {
      warnings.push('Fullscreen may be restricted when running in an iframe');
    }
    
    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }
  
  static validateTouchSupport(): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    
    // Check if touch events are supported
    const hasTouch = typeof window !== 'undefined' && (
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      (window as any).DocumentTouch !== undefined
    );
    
    if (!hasTouch) {
      warnings.push('Touch events are not supported - mobile experience may be limited');
    }
    
    // Check for pointer events support
    const hasPointerEvents = typeof window !== 'undefined' && 'onpointerdown' in window;
    
    if (!hasPointerEvents) {
      warnings.push('Pointer events are not supported - may have limited touch precision');
    }
    
    return {
      isValid: true, // Touch support is not required, just recommended
      errors,
      warnings
    };
  }
  
  static validateAll(
    dimensions: ViewportDimensions,
    deviceType: DeviceType,
    config: LayoutConfiguration
  ): ValidationResult {
    const results = [
      this.validateViewportDimensions(dimensions),
      this.validateLayoutConfiguration(config),
      this.validateDeviceTypeSupport(deviceType, dimensions),
      this.validateSplitscreenCapability(dimensions, deviceType, config),
      this.validateFullscreenSupport(),
      this.validateTouchSupport()
    ];
    
    const allErrors = results.flatMap(r => r.errors);
    const allWarnings = results.flatMap(r => r.warnings);
    
    return {
      isValid: allErrors.length === 0,
      errors: allErrors,
      warnings: allWarnings
    };
  }
}