import type { ToolInput, ToolOutput } from './common.js';

export type ToolCategory =
  | 'mcp'
  | 'development'
  | 'deployment'
  | 'cloud'
  | 'monitoring';

export interface ToolDefinition {
  name: string;
  category: ToolCategory;
  description: string;
  inputSchema: Record<string, ToolParameterSchema>;
  async: boolean;
  timeout?: number;
}

export interface ToolParameterSchema {
  type: 'string' | 'number' | 'boolean' | 'object' | 'array';
  description: string;
  required: boolean;
  enum?: string[];
  default?: unknown;
}

export interface ITool {
  readonly definition: ToolDefinition;
  execute(input: ToolInput): Promise<ToolOutput>;
  validate(input: ToolInput): ValidationResult;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export interface DeploymentTarget {
  environment: 'development' | 'staging' | 'production';
  provider: 'aws' | 'gcp' | 'azure' | 'docker' | 'kubernetes';
  region?: string;
  namespace?: string;
}

export interface DeploymentResult {
  success: boolean;
  deploymentId: string;
  url?: string;
  version: string;
  timestamp: Date;
  logs: string[];
}

export interface MonitoringMetric {
  name: string;
  value: number;
  unit: string;
  timestamp: Date;
  labels?: Record<string, string>;
}
