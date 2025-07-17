# Splitscreen Architecture Documentation

## Overview

This document describes the refactored splitscreen architecture for the GBA emulator, following Clean Architecture principles, Domain-Driven Design (DDD), and Command Query Responsibility Segregation (CQRS) patterns.

## Architecture Layers

### 1. Domain Layer (`src/domain/`)

The domain layer contains the core business logic and is independent of external concerns.

#### Entities
- **`SplitscreenStateEntity`** - Represents the current state of the splitscreen layout
- **`SplitscreenState`** - Value object containing layout information
- **`ViewportDimensions`** - Screen dimensions and device pixel ratio

#### Value Objects
- **`LayoutConfiguration`** - Immutable configuration for layout calculations
- **`AspectRatio`** - Represents canvas aspect ratio (240:160 for GBA)
- **`Size`** - Represents width and height dimensions
- **`Padding`** - Represents padding around layout elements

#### Services
- **`SplitscreenLayoutService`** - Calculates optimal layouts for different devices
- **`ISplitscreenLayoutService`** - Interface for layout calculations

#### Events
- **`SplitscreenActivatedEvent`** - Fired when splitscreen is activated
- **`SplitscreenDeactivatedEvent`** - Fired when splitscreen is deactivated
- **`SplitscreenLayoutChangedEvent`** - Fired when layout changes
- **`SplitscreenErrorEvent`** - Fired on errors

#### Repositories
- **`ISplitscreenRepository`** - Interface for data persistence

### 2. Application Layer (`src/application/`)

The application layer orchestrates domain entities and implements use cases.

#### Commands (Write Operations)
- **`ActivateSplitscreenCommand`** - Activates splitscreen mode
- **`DeactivateSplitscreenCommand`** - Deactivates splitscreen mode
- **`UpdateSplitscreenLayoutCommand`** - Updates layout configuration
- **`OptimizeSplitscreenForDeviceCommand`** - Optimizes for specific device

#### Queries (Read Operations)
- **`GetSplitscreenStateQuery`** - Retrieves current state
- **`GetSplitscreenLayoutQuery`** - Retrieves layout information
- **`IsSplitscreenActiveQuery`** - Checks if splitscreen is active
- **`GetSplitscreenHistoryQuery`** - Retrieves state history

#### Services
- **`SplitscreenCommandService`** - Handles all command operations
- **`SplitscreenQueryService`** - Handles all query operations

#### Validators
- **`SplitscreenValidators`** - Validates inputs and configurations

### 3. Infrastructure Layer (`src/infrastructure/`)

The infrastructure layer provides concrete implementations for external concerns.

#### Repositories
- **`SplitscreenRepository`** - LocalStorage-based persistence implementation

#### Services
- **`DeviceDetectionService`** - Detects device type and capabilities
- **`SplitscreenEventBus`** - Event publishing and subscription

#### Dependency Injection
- **`ServiceRegistry`** - Service registration and resolution
- **`Container`** - Dependency injection container

### 4. Presentation Layer (`src/presentation/`)

The presentation layer contains UI components and React-specific logic.

#### Components
- **`SplitscreenContainer`** - Main container component
- **`SplitscreenControls`** - Touch controls for splitscreen mode
- **`SplitscreenErrorBoundary`** - Error handling component
- **`ModernGBAEmulator`** - Updated emulator component

#### Hooks
- **`useSplitscreenController`** - React hook for splitscreen functionality

## Key Design Principles

### 1. Separation of Concerns

Each layer has a specific responsibility:
- **Domain**: Business logic and rules
- **Application**: Use cases and orchestration
- **Infrastructure**: External dependencies
- **Presentation**: UI and user interaction

### 2. Dependency Inversion

Higher-level layers don't depend on lower-level layers. Dependencies are injected through interfaces.

### 3. CQRS (Command Query Responsibility Segregation)

Read and write operations are separated:
- **Commands**: Modify state and return success/failure
- **Queries**: Return data without side effects

### 4. Event-Driven Architecture

Domain events are published when state changes occur, allowing for loose coupling between components.

### 5. Immutability

Value objects and entities are immutable, ensuring predictable state changes.

## Usage Examples

### Basic Usage

```typescript
import { ModernGBAEmulator } from './src/presentation/components/ModernGBAEmulator';

// Use the modernized emulator with splitscreen support
<ModernGBAEmulator
  romUrl="/path/to/rom.gba"
  enableSplitscreen={true}
  autoLoad={true}
/>
```

### Advanced Usage with Custom Configuration

```typescript
import { useSplitscreenController } from './src/presentation/hooks/useSplitscreenController';
import { LayoutConfiguration } from './src/domain/value-objects/LayoutConfiguration';

const CustomEmulator = () => {
  const {
    isActive,
    activate,
    deactivate,
    updateLayout,
    currentState,
    capabilities
  } = useSplitscreenController('my-emulator');

  const handleActivate = async () => {
    if (capabilities.isMobile && capabilities.supportsFullscreen) {
      await activate();
    }
  };

  return (
    <div>
      <button onClick={handleActivate}>
        Activate Splitscreen
      </button>
      {isActive && (
        <div>
          Canvas: {currentState?.canvasPosition.width}x{currentState?.canvasPosition.height}
          Controls: {currentState?.controlsPosition.width}x{currentState?.controlsPosition.height}
        </div>
      )}
    </div>
  );
};
```

### Manual Service Usage

```typescript
import { getSplitscreenServices } from './src/infrastructure/di/ServiceRegistry';
import { ActivateSplitscreenCommand } from './src/application/commands/SplitscreenCommands';

const services = getSplitscreenServices();
const viewport = services.deviceDetection.getViewportDimensions();

const command = new ActivateSplitscreenCommand(
  'emulator-1',
  viewport,
  LayoutConfiguration.default(),
  services.deviceDetection.detectDeviceType()
);

const result = await services.commandService.execute(command);
```

## Benefits of This Architecture

### 1. Testability
Each layer can be tested independently with mocked dependencies.

### 2. Maintainability
Clear separation of concerns makes the code easier to understand and modify.

### 3. Scalability
New features can be added without affecting existing functionality.

### 4. Flexibility
Different implementations can be swapped without changing business logic.

### 5. Reusability
Domain logic can be reused across different platforms or frameworks.

## Device-Specific Optimizations

### Mobile Devices
- Automatic landscape detection
- Touch-optimized controls
- Haptic feedback integration
- Reduced control sizes for better finger access

### Tablet Devices
- Balanced canvas/controls ratio
- Support for both orientations
- Optimized touch target sizes

### Desktop Devices
- Keyboard shortcut support
- Larger control elements
- Multi-window considerations

## Error Handling

The architecture includes comprehensive error handling:

1. **Validation**: Input validation at application layer
2. **Domain Errors**: Business rule violations
3. **Infrastructure Errors**: External service failures
4. **Presentation Errors**: UI error boundaries

## Performance Considerations

- **Lazy Loading**: Components and services are loaded on demand
- **Memoization**: Expensive calculations are cached
- **Event Throttling**: Layout updates are throttled to prevent excessive recalculations
- **Memory Management**: Proper cleanup of event listeners and timers

## Future Enhancements

1. **Persistence**: Add cloud storage for layout preferences
2. **Customization**: Allow users to customize layouts
3. **Accessibility**: Add keyboard navigation and screen reader support
4. **Analytics**: Track usage patterns for optimization
5. **Multi-Player**: Support for multiple controllers in splitscreen

## Migration Guide

To migrate from the old implementation to the new architecture:

1. Replace `GBAEmulator` with `ModernGBAEmulator`
2. Update imports to use new component paths
3. Replace direct state management with `useSplitscreenController`
4. Update error handling to use `SplitscreenErrorBoundary`

## Testing Strategy

The architecture supports comprehensive testing:

- **Unit Tests**: Test individual classes and functions
- **Integration Tests**: Test layer interactions
- **Component Tests**: Test React components with mocked services
- **End-to-End Tests**: Test complete user workflows

## Conclusion

This refactored architecture provides a solid foundation for splitscreen functionality while maintaining clean, testable, and maintainable code. The separation of concerns ensures that business logic is independent of UI frameworks and external dependencies, making the system more robust and easier to evolve.