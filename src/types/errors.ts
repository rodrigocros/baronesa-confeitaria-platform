export class PlatformError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'PlatformError';
  }
}

export class AgentError extends PlatformError {
  constructor(
    message: string,
    public readonly agentRole: string,
    details?: Record<string, unknown>
  ) {
    super(message, 'AGENT_ERROR', details);
    this.name = 'AgentError';
  }
}

export class ToolError extends PlatformError {
  constructor(
    message: string,
    public readonly toolName: string,
    details?: Record<string, unknown>
  ) {
    super(message, 'TOOL_ERROR', details);
    this.name = 'ToolError';
  }
}

export class WorkflowError extends PlatformError {
  constructor(
    message: string,
    public readonly workflowName: string,
    public readonly stepName?: string,
    details?: Record<string, unknown>
  ) {
    super(message, 'WORKFLOW_ERROR', details);
    this.name = 'WorkflowError';
  }
}

export class ValidationError extends PlatformError {
  constructor(
    message: string,
    public readonly field?: string,
    details?: Record<string, unknown>
  ) {
    super(message, 'VALIDATION_ERROR', details);
    this.name = 'ValidationError';
  }
}

export class ConfigurationError extends PlatformError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, 'CONFIGURATION_ERROR', details);
    this.name = 'ConfigurationError';
  }
}

export class DeploymentError extends PlatformError {
  constructor(
    message: string,
    public readonly target: string,
    details?: Record<string, unknown>
  ) {
    super(message, 'DEPLOYMENT_ERROR', details);
    this.name = 'DeploymentError';
  }
}
