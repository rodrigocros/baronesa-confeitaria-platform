import type { SkillContext, SkillResult } from './common.js';

export interface SkillDefinition {
  name: string;
  version: string;
  description: string;
  category: SkillCategory;
  inputs: SkillInput[];
}

export type SkillCategory =
  | 'backend'
  | 'frontend'
  | 'devops'
  | 'cloud'
  | 'shared';

export interface SkillInput {
  name: string;
  type: string;
  required: boolean;
  description: string;
  defaultValue?: unknown;
}

export interface ISkill {
  readonly definition: SkillDefinition;
  execute(params: Record<string, unknown>, context: SkillContext): Promise<SkillResult>;
  validate(params: Record<string, unknown>): boolean;
}

export interface SkillRegistry {
  register(skill: ISkill): void;
  get(name: string): ISkill | undefined;
  list(category?: SkillCategory): ISkill[];
}

export interface CodeGenerationParams {
  language: string;
  framework?: string;
  featureName: string;
  requirements: string[];
  patterns?: string[];
}

export interface DatabaseDesignParams {
  entityName: string;
  fields: FieldDefinition[];
  relationships?: RelationshipDefinition[];
}

export interface FieldDefinition {
  name: string;
  type: string;
  required: boolean;
  unique?: boolean;
  defaultValue?: unknown;
}

export interface RelationshipDefinition {
  type: 'one-to-one' | 'one-to-many' | 'many-to-many';
  entity: string;
  foreignKey: string;
}
