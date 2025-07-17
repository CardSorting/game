import { injectable } from 'inversify';
import { DeviceType } from '../../domain/services/SplitscreenLayoutService';

export interface IDeviceDetectionService {
  detectDeviceType(): DeviceType;
  getViewportDimensions(): { width: number; height: number; devicePixelRatio: number };
  isMobile(): boolean;
  isTablet(): boolean;
  isDesktop(): boolean;
  getOrientation(): 'portrait' | 'landscape';
  supportsTouch(): boolean;
  supportsFullscreen(): boolean;
}

@injectable()
export class DeviceDetectionService implements IDeviceDetectionService {
  
  detectDeviceType(): DeviceType {
    if (this.isMobile()) {
      return DeviceType.Mobile;
    } else if (this.isTablet()) {
      return DeviceType.Tablet;
    } else {
      return DeviceType.Desktop;
    }
  }

  getViewportDimensions(): { width: number; height: number; devicePixelRatio: number } {
    return {
      width: window.innerWidth,
      height: window.innerHeight,
      devicePixelRatio: window.devicePixelRatio || 1
    };
  }

  isMobile(): boolean {
    // Check screen size
    const { width, height } = this.getViewportDimensions();
    const maxDimension = Math.max(width, height);
    
    if (maxDimension <= 768) {
      return true;
    }

    // Check user agent
    const userAgent = navigator.userAgent;
    const mobileRegex = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile|mobile|CriOS/i;
    
    return mobileRegex.test(userAgent);
  }

  isTablet(): boolean {
    const { width, height } = this.getViewportDimensions();
    const maxDimension = Math.max(width, height);
    const minDimension = Math.min(width, height);
    
    // Tablet size range (768px to 1024px)
    if (maxDimension >= 768 && maxDimension <= 1024 && minDimension >= 600) {
      return true;
    }

    // Check for tablet-specific user agents
    const userAgent = navigator.userAgent;
    const tabletRegex = /iPad|Tablet|KFAPWI|Nexus 7|Nexus 10|tablet|android|silk|playbook|bb10|rimtablet/i;
    
    return tabletRegex.test(userAgent) && !this.isMobile();
  }

  isDesktop(): boolean {
    return !this.isMobile() && !this.isTablet();
  }

  getOrientation(): 'portrait' | 'landscape' {
    const { width, height } = this.getViewportDimensions();
    return width > height ? 'landscape' : 'portrait';
  }

  supportsTouch(): boolean {
    return 'ontouchstart' in window || 
           navigator.maxTouchPoints > 0 || 
           (window as any).DocumentTouch !== undefined;
  }

  supportsFullscreen(): boolean {
    const element = document.documentElement;
    return !!(
      element.requestFullscreen ||
      (element as any).webkitRequestFullscreen ||
      (element as any).msRequestFullscreen ||
      (element as any).mozRequestFullScreen
    );
  }

  // Additional utility methods
  getScreenInfo(): {
    screenWidth: number;
    screenHeight: number;
    availableWidth: number;
    availableHeight: number;
    colorDepth: number;
    pixelDepth: number;
  } {
    return {
      screenWidth: screen.width,
      screenHeight: screen.height,
      availableWidth: screen.availWidth,
      availableHeight: screen.availHeight,
      colorDepth: screen.colorDepth,
      pixelDepth: screen.pixelDepth
    };
  }

  getDeviceCapabilities(): {
    hasVibration: boolean;
    hasGeolocation: boolean;
    hasDeviceOrientation: boolean;
    hasDeviceMotion: boolean;
    hasWebGL: boolean;
    hasWebAudio: boolean;
  } {
    return {
      hasVibration: 'vibrate' in navigator,
      hasGeolocation: 'geolocation' in navigator,
      hasDeviceOrientation: 'ondeviceorientation' in window,
      hasDeviceMotion: 'ondevicemotion' in window,
      hasWebGL: this.hasWebGL(),
      hasWebAudio: this.hasWebAudio()
    };
  }

  private hasWebGL(): boolean {
    try {
      const canvas = document.createElement('canvas');
      return !!(
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl')
      );
    } catch (error) {
      return false;
    }
  }

  private hasWebAudio(): boolean {
    return !!(
      window.AudioContext ||
      (window as any).webkitAudioContext ||
      (window as any).mozAudioContext
    );
  }

  // Performance metrics
  getPerformanceMetrics(): {
    memory?: {
      usedJSHeapSize: number;
      totalJSHeapSize: number;
      jsHeapSizeLimit: number;
    };
    connection?: {
      effectiveType: string;
      downlink: number;
      rtt: number;
    };
  } {
    const performance = window.performance as any;
    const result: any = {};

    if (performance.memory) {
      result.memory = {
        usedJSHeapSize: performance.memory.usedJSHeapSize,
        totalJSHeapSize: performance.memory.totalJSHeapSize,
        jsHeapSizeLimit: performance.memory.jsHeapSizeLimit
      };
    }

    const nav = navigator as any;
    if (nav.connection) {
      const connection = nav.connection;
      result.connection = {
        effectiveType: connection.effectiveType,
        downlink: connection.downlink,
        rtt: connection.rtt
      };
    }

    return result;
  }

  // Device-specific recommendations
  getRecommendations(): string[] {
    const recommendations: string[] = [];
    const deviceType = this.detectDeviceType();
    const orientation = this.getOrientation();
    const capabilities = this.getDeviceCapabilities();

    switch (deviceType) {
      case DeviceType.Mobile:
        if (orientation === 'portrait') {
          recommendations.push('Rotate to landscape for better gaming experience');
        }
        if (capabilities.hasVibration) {
          recommendations.push('Enable haptic feedback for better immersion');
        }
        recommendations.push('Use fullscreen mode for optimal experience');
        break;

      case DeviceType.Tablet:
        recommendations.push('Take advantage of larger screen size');
        if (this.supportsTouch()) {
          recommendations.push('Use touch gestures for intuitive control');
        }
        break;

      case DeviceType.Desktop:
        recommendations.push('Use keyboard shortcuts for quick actions');
        recommendations.push('Consider multi-window setup for productivity');
        break;
    }

    return recommendations;
  }
}
