import { useCallback, useEffect, useRef, useState } from 'react';
import { 
  ActivateSplitscreenCommand, 
  DeactivateSplitscreenCommand,
  UpdateSplitscreenLayoutCommand 
} from '../../application/commands/SplitscreenCommands';
import { GetSplitscreenStateQuery, IsSplitscreenActiveQuery } from '../../application/queries/SplitscreenQueries';
import { SplitscreenState } from '../../domain/entities/SplitscreenState';
import { LayoutConfiguration } from '../../domain/value-objects/LayoutConfiguration';
import { DeviceType } from '../../domain/services/SplitscreenLayoutService';
import { SplitscreenDomainEvent } from '../../domain/events/SplitscreenEvents';

// Mock services - these would be injected via DI container in real implementation
const mockCommandService = {
  execute: async (command: any) => ({ success: true, entity: null, events: [], errors: [] })
};

const mockQueryService = {
  execute: async (query: any) => {
    if (query.type === 'IsSplitscreenActive') return false;
    if (query.type === 'GetSplitscreenState') return { state: null, isActive: false, lastUpdated: 0 };
    return null;
  }
};

const mockEventBus = {
  publish: async (event: SplitscreenDomainEvent) => {},
  subscribe: (eventType: string, handler: any) => {},
  unsubscribe: (eventType: string, handler: any) => {}
};

const mockDeviceDetection = {
  detectDeviceType: () => DeviceType.Mobile,
  getViewportDimensions: () => ({ width: window.innerWidth, height: window.innerHeight, devicePixelRatio: 1 }),
  isMobile: () => window.innerWidth < 768,
  getOrientation: () => (window.innerWidth > window.innerHeight ? 'landscape' : 'portrait') as 'landscape' | 'portrait',
  supportsFullscreen: () => true,
  supportsTouch: () => true
};

export interface UseSplitscreenControllerResult {
  // State
  isActive: boolean;
  currentState: SplitscreenState | null;
  isLoading: boolean;
  error: string | null;
  deviceType: DeviceType;
  orientation: 'portrait' | 'landscape';
  
  // Actions
  activate: () => Promise<void>;
  deactivate: () => Promise<void>;
  updateLayout: () => Promise<void>;
  
  // Viewport info
  viewportDimensions: {
    width: number;
    height: number;
    devicePixelRatio: number;
  };
  
  // Device capabilities
  capabilities: {
    isMobile: boolean;
    supportsTouch: boolean;
    supportsFullscreen: boolean;
  };
}

export const useSplitscreenController = (
  aggregateId: string = 'default-emulator'
): UseSplitscreenControllerResult => {
  const [isActive, setIsActive] = useState<boolean>(false);
  const [currentState, setCurrentState] = useState<SplitscreenState | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [deviceType, setDeviceType] = useState<DeviceType>(DeviceType.Mobile);
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [viewportDimensions, setViewportDimensions] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
    devicePixelRatio: window.devicePixelRatio || 1
  });
  
  const eventHandlersRef = useRef<Map<string, (event: SplitscreenDomainEvent) => void>>(new Map());

  // Initialize device detection
  useEffect(() => {
    const updateDeviceInfo = () => {
      setDeviceType(mockDeviceDetection.detectDeviceType());
      setOrientation(mockDeviceDetection.getOrientation());
      setViewportDimensions(mockDeviceDetection.getViewportDimensions());
    };

    updateDeviceInfo();
    window.addEventListener('resize', updateDeviceInfo);
    window.addEventListener('orientationchange', updateDeviceInfo);

    return () => {
      window.removeEventListener('resize', updateDeviceInfo);
      window.removeEventListener('orientationchange', updateDeviceInfo);
    };
  }, []);

  // Load initial state
  useEffect(() => {
    const loadInitialState = async () => {
      try {
        setIsLoading(true);
        
        const isActiveResult = await mockQueryService.execute(
          new IsSplitscreenActiveQuery(aggregateId)
        );
        
        if (typeof isActiveResult === 'boolean') {
          setIsActive(isActiveResult);
          
          const stateResult = await mockQueryService.execute(
            new GetSplitscreenStateQuery(aggregateId)
          );
          
          if (stateResult && typeof stateResult === 'object' && 'state' in stateResult && stateResult.state) {
            setCurrentState(stateResult.state);
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load splitscreen state');
      } finally {
        setIsLoading(false);
      }
    };

    loadInitialState();
  }, [aggregateId]);

  // Setup event handlers
  useEffect(() => {
    const handleSplitscreenActivated = (event: SplitscreenDomainEvent) => {
      if (event.eventType === 'SplitscreenActivated') {
        const activatedEvent = event as any;
        setIsActive(true);
        setCurrentState(activatedEvent.state);
        setError(null);
      }
    };

    const handleSplitscreenDeactivated = (event: SplitscreenDomainEvent) => {
      if (event.eventType === 'SplitscreenDeactivated') {
        setIsActive(false);
        setCurrentState(null);
        setError(null);
      }
    };

    const handleLayoutChanged = (event: SplitscreenDomainEvent) => {
      if (event.eventType === 'SplitscreenLayoutChanged') {
        const layoutEvent = event as any;
        setCurrentState(layoutEvent.newState);
        setError(null);
      }
    };

    const handleSplitscreenError = (event: SplitscreenDomainEvent) => {
      if (event.eventType === 'SplitscreenError') {
        const errorEvent = event as any;
        setError(`Splitscreen error: ${errorEvent.error}`);
      }
    };

    // Subscribe to events
    mockEventBus.subscribe('SplitscreenActivated', handleSplitscreenActivated);
    mockEventBus.subscribe('SplitscreenDeactivated', handleSplitscreenDeactivated);
    mockEventBus.subscribe('SplitscreenLayoutChanged', handleLayoutChanged);
    mockEventBus.subscribe('SplitscreenError', handleSplitscreenError);

    // Store handlers for cleanup
    eventHandlersRef.current.set('SplitscreenActivated', handleSplitscreenActivated);
    eventHandlersRef.current.set('SplitscreenDeactivated', handleSplitscreenDeactivated);
    eventHandlersRef.current.set('SplitscreenLayoutChanged', handleLayoutChanged);
    eventHandlersRef.current.set('SplitscreenError', handleSplitscreenError);

    return () => {
      eventHandlersRef.current.forEach((handler, eventType) => {
        mockEventBus.unsubscribe(eventType, handler);
      });
      eventHandlersRef.current.clear();
    };
  }, []);

  const activate = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const command = new ActivateSplitscreenCommand(
        aggregateId,
        viewportDimensions,
        LayoutConfiguration.default(),
        deviceType
      );

      const result = await mockCommandService.execute(command);
      
      if (!result.success) {
        throw new Error(result.errors?.join(', ') || 'Failed to activate splitscreen');
      }

      // Events will be published and handled by event handlers
      if (result.events) {
        for (const event of result.events) {
          await mockEventBus.publish(event);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to activate splitscreen');
    } finally {
      setIsLoading(false);
    }
  }, [aggregateId, viewportDimensions, deviceType]);

  const deactivate = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const command = new DeactivateSplitscreenCommand(aggregateId);
      const result = await mockCommandService.execute(command);
      
      if (!result.success) {
        throw new Error(result.errors?.join(', ') || 'Failed to deactivate splitscreen');
      }

      if (result.events) {
        for (const event of result.events) {
          await mockEventBus.publish(event);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to deactivate splitscreen');
    } finally {
      setIsLoading(false);
    }
  }, [aggregateId]);

  const updateLayout = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const command = new UpdateSplitscreenLayoutCommand(
        aggregateId,
        viewportDimensions,
        LayoutConfiguration.default(),
        deviceType
      );

      const result = await mockCommandService.execute(command);
      
      if (!result.success) {
        throw new Error(result.errors?.join(', ') || 'Failed to update layout');
      }

      if (result.events) {
        for (const event of result.events) {
          await mockEventBus.publish(event);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update layout');
    } finally {
      setIsLoading(false);
    }
  }, [aggregateId, viewportDimensions, deviceType]);

  return {
    // State
    isActive,
    currentState,
    isLoading,
    error,
    deviceType,
    orientation,
    viewportDimensions,
    
    // Actions
    activate,
    deactivate,
    updateLayout,
    
    // Device capabilities
    capabilities: {
      isMobile: mockDeviceDetection.isMobile(),
      supportsTouch: mockDeviceDetection.supportsTouch(),
      supportsFullscreen: mockDeviceDetection.supportsFullscreen()
    }
  };
};
