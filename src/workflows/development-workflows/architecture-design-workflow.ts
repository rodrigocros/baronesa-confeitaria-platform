import type { IWorkflow, WorkflowDefinition, WorkflowExecution, WorkflowInput } from '../../types/workflows.js';
import type { AgentContext } from '../../types/common.js';
import { defaultExecutor } from '../workflow-executor.js';
import { logger } from '../../utils/logger.js';

export class ArchitectureDesignWorkflow implements IWorkflow {
  readonly definition: WorkflowDefinition = {
    name: 'architecture-design',
    description: 'Design arquitetural multi-perspectiva: backend, segurança, infra e documentação',
    version: '1.0.0',
    steps: [
      {
        name: 'requirements-analysis',
        agentRole: 'project-manager',
        promptTemplate: 'Analise requisitos para: {{systemName}}\nDescrição: {{description}}\nIdentifique casos de uso e non-functional requirements.',
      },
      {
        name: 'backend-architecture',
        agentRole: 'backend-architect',
        promptTemplate: 'Projete arquitetura backend para: {{systemName}}\nDefina serviços, APIs e padrões de design.',
        dependsOn: ['requirements-analysis'],
      },
      {
        name: 'database-design',
        agentRole: 'database-expert',
        promptTemplate: 'Projete modelo de dados para: {{systemName}}\nEntidades, relacionamentos e estratégia de persistência.',
        dependsOn: ['backend-architecture'],
      },
      {
        name: 'security-design',
        agentRole: 'security-architect',
        promptTemplate: 'Defina arquitetura de segurança para: {{systemName}}\nAutenticação, autorização e threat model.',
        dependsOn: ['backend-architecture'],
      },
      {
        name: 'infrastructure-design',
        agentRole: 'cloud-architect',
        promptTemplate: 'Projete infraestrutura cloud para: {{systemName}}\nEscalabilidade, HA, disaster recovery e custos.',
        dependsOn: ['backend-architecture', 'security-design'],
      },
      {
        name: 'architecture-docs',
        agentRole: 'documentation-expert',
        promptTemplate: 'Documente a arquitetura de: {{systemName}}\nCrie diagramas C4, ADRs e guia de onboarding.',
        dependsOn: ['backend-architecture', 'database-design', 'security-design', 'infrastructure-design'],
      },
    ],
    timeout: 360000,
    retryPolicy: { maxAttempts: 1, backoffMs: 2000, backoffMultiplier: 2 },
  };

  async execute(input: WorkflowInput, context: AgentContext): Promise<WorkflowExecution> {
    logger.info(`[ArchitectureDesignWorkflow] Sistema: ${input['systemName']}`);
    return defaultExecutor.execute(this, input, context);
  }

  async cancel(executionId: string): Promise<void> {
    logger.warn(`[ArchitectureDesignWorkflow] Cancelando: ${executionId}`);
  }
}
