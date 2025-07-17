// Removed inversify import
import { 
  SplitscreenCommand, 
  ActivateSplitscreenCommand, 
  DeactivateSplitscreenCommand,
  UpdateSplitscreenLayoutCommand,
  OptimizeSplitscreenForDeviceCommand,
  ValidateSplitscreenLayoutCommand
} from '../commands/SplitscreenCommands';
import { SplitscreenStateEntity, ViewportDimensions } from '../../domain/entities/SplitscreenState';
import { LayoutConfiguration } from '../../domain/value-objects/LayoutConfiguration';
import { ISplitscreenLayoutService, DeviceType } from '../../domain/services/SplitscreenLayoutService';
import { 
  SplitscreenDomainEvent,
  SplitscreenActivatedEvent,
  SplitscreenDeactivatedEvent,
  SplitscreenLayoutChangedEvent,
  SplitscreenErrorEvent,
  LayoutChangeReason,
  SplitscreenError
} from '../../domain/events/SplitscreenEvents';
import { ISplitscreenRepository } from '../../domain/repositories/ISplitscreenRepository';

export interface ISplitscreenCommandService {
  execute(command: SplitscreenCommand): Promise<SplitscreenCommandResult>;
}

export interface SplitscreenCommandResult {
  success: boolean;
  entity?: SplitscreenStateEntity;
  events?: SplitscreenDomainEvent[];
  errors?: string[];
}

export class SplitscreenCommandService implements ISplitscreenCommandService {
  
  constructor(
    private readonly repository: ISplitscreenRepository,
    private readonly layoutService: ISplitscreenLayoutService
  ) {}

  async execute(command: SplitscreenCommand): Promise<SplitscreenCommandResult> {
    try {
      if (command.type === 'ActivateSplitscreen') {
        return await this.handleActivateSplitscreen(command as ActivateSplitscreenCommand);
      } else if (command.type === 'DeactivateSplitscreen') {
        return await this.handleDeactivateSplitscreen(command as DeactivateSplitscreenCommand);
      } else if (command.type === 'UpdateSplitscreenLayout') {
        return await this.handleUpdateLayout(command as UpdateSplitscreenLayoutCommand);
      } else if (command.type === 'OptimizeSplitscreenForDevice') {
        return await this.handleOptimizeForDevice(command as OptimizeSplitscreenForDeviceCommand);
      } else if (command.type === 'ValidateSplitscreenLayout') {
        return await this.handleValidateLayout(command as ValidateSplitscreenLayoutCommand);
      } else {
        return {
          success: false,
          errors: [`Unknown command type: ${(command as any).type}`]
        };
      }
    } catch (error) {
      return {
        success: false,
        errors: [error instanceof Error ? error.message : 'Unknown error occurred']
      };
    }
  }

  private async handleActivateSplitscreen(
    command: ActivateSplitscreenCommand
  ): Promise<SplitscreenCommandResult> {
    const configuration = command.configuration || LayoutConfiguration.default();
    
    // Get or create entity
    let entity = await this.repository.findById(command.aggregateId);
    if (!entity) {
      entity = new SplitscreenStateEntity(
        command.aggregateId,
        {
          isActive: false,
          orientation: 'portrait',
          canvasPosition: { x: 0, y: 0, width: 0, height: 0 },
          controlsPosition: { x: 0, y: 0, width: 0, height: 0 },
          canvasSize: { width: 0, height: 0 },
          controlsSize: { width: 0, height: 0 },
          timestamp: Date.now()
        },
        command.viewportDimensions
      );
    }

    // Update entity with new viewport dimensions
    entity = entity.withNewViewportDimensions(command.viewportDimensions);
    
    // Calculate optimal layout
    const newState = this.layoutService.calculateLayout(entity, configuration);
    
    // Validate layout
    const isValid = this.layoutService.validateLayout(newState, command.viewportDimensions);
    if (!isValid) {
      return {
        success: false,
        errors: ['Cannot activate splitscreen: invalid layout for current viewport']
      };
    }

    // Apply device optimization if specified
    let optimizedState = newState;
    if (command.deviceType) {
      optimizedState = this.layoutService.optimizeForDevice(
        newState,
        command.viewportDimensions,
        command.deviceType
      );
    }

    // Create new entity with active state
    const updatedEntity = new SplitscreenStateEntity(
      command.aggregateId,
      optimizedState,
      command.viewportDimensions
    );

    // Save to repository
    await this.repository.save(updatedEntity);

    // Create domain event
    const events = [
      new SplitscreenActivatedEvent(
        command.aggregateId,
        optimizedState,
        entity.state
      )
    ];

    return {
      success: true,
      entity: updatedEntity,
      events
    };
  }

  private async handleDeactivateSplitscreen(
    command: DeactivateSplitscreenCommand
  ): Promise<SplitscreenCommandResult> {
    const entity = await this.repository.findById(command.aggregateId);
    if (!entity) {
      return {
        success: false,
        errors: ['Splitscreen entity not found']
      };
    }

    if (!entity.isActive) {
      return {
        success: true,
        entity
      };
    }

    const previousState = entity.state;
    const updatedEntity = entity.withActiveState(false);
    
    await this.repository.save(updatedEntity);

    const events = [
      new SplitscreenDeactivatedEvent(
        command.aggregateId,
        previousState
      )
    ];

    return {
      success: true,
      entity: updatedEntity,
      events
    };
  }

  private async handleUpdateLayout(
    command: UpdateSplitscreenLayoutCommand
  ): Promise<SplitscreenCommandResult> {
    const entity = await this.repository.findById(command.aggregateId);
    if (!entity) {
      return {
        success: false,
        errors: ['Splitscreen entity not found']
      };
    }

    const configuration = command.configuration || LayoutConfiguration.default();
    const updatedEntity = entity.withNewViewportDimensions(command.viewportDimensions);
    
    const newState = this.layoutService.calculateLayout(updatedEntity, configuration);
    
    const isValid = this.layoutService.validateLayout(newState, command.viewportDimensions);
    if (!isValid) {
      return {
        success: false,
        errors: ['Cannot update layout: invalid layout for current viewport']
      };
    }

    let optimizedState = newState;
    if (command.deviceType) {
      optimizedState = this.layoutService.optimizeForDevice(
        newState,
        command.viewportDimensions,
        command.deviceType
      );
    }

    const finalEntity = new SplitscreenStateEntity(
      command.aggregateId,
      optimizedState,
      command.viewportDimensions
    );

    await this.repository.save(finalEntity);

    const events = [
      new SplitscreenLayoutChangedEvent(
        command.aggregateId,
        optimizedState,
        entity.state,
        LayoutChangeReason.UserTriggered
      )
    ];

    return {
      success: true,
      entity: finalEntity,
      events
    };
  }

  private async handleOptimizeForDevice(
    command: OptimizeSplitscreenForDeviceCommand
  ): Promise<SplitscreenCommandResult> {
    const entity = await this.repository.findById(command.aggregateId);
    if (!entity) {
      return {
        success: false,
        errors: ['Splitscreen entity not found']
      };
    }

    const optimizedState = this.layoutService.optimizeForDevice(
      entity.state,
      command.viewportDimensions,
      command.deviceType
    );

    const finalEntity = new SplitscreenStateEntity(
      command.aggregateId,
      optimizedState,
      command.viewportDimensions
    );

    await this.repository.save(finalEntity);

    const events = [
      new SplitscreenLayoutChangedEvent(
        command.aggregateId,
        optimizedState,
        entity.state,
        LayoutChangeReason.DeviceTypeChanged
      )
    ];

    return {
      success: true,
      entity: finalEntity,
      events
    };
  }

  private async handleValidateLayout(
    command: ValidateSplitscreenLayoutCommand
  ): Promise<SplitscreenCommandResult> {
    const entity = await this.repository.findById(command.aggregateId);
    if (!entity) {
      return {
        success: false,
        errors: ['Splitscreen entity not found']
      };
    }

    const isValid = this.layoutService.validateLayout(entity.state, command.viewportDimensions);
    
    if (!isValid) {
      const events = [
        new SplitscreenErrorEvent(
          command.aggregateId,
          SplitscreenError.LayoutValidationFailed
        )
      ];

      return {
        success: false,
        entity,
        events,
        errors: ['Layout validation failed']
      };
    }

    return {
      success: true,
      entity
    };
  }
}
