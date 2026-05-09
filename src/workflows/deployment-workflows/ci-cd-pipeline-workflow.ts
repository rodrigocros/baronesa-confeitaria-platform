import type { IWorkflow, WorkflowDefinition, WorkflowExecution, WorkflowInput } from '../../types/workflows.js';
import type { AgentContext } from '../../types/common.js';
import { defaultExecutor } from '../workflow-executor.js';
import { logger } from '../../utils/logger.js';

export class CiCdPipelineWorkflow implements IWorkflow {
  readonly definition: WorkflowDefinition = {
    name: 'ci-cd-pipeline',
    description: 'Pipeline CI/CD completo: lint, testes, build Docker, security scan, deploy e validação',
    version: '1.0.0',
    steps: [
      {
        name: 'lint-and-typecheck',
        agentRole: 'ci-cd-specialist',
        promptTemplate: 'Execute lint e type check para branch: {{branch}}\nProjeto: Baronesa Confeitaria (TypeScript/Node.js)\nReporte erros e warnings encontrados.',
      },
      {
        name: 'run-tests',
        agentRole: 'quality-assurance',
        promptTemplate: 'Execute a suite de testes para: {{branch}}\nReporte cobertura, falhas e tempo de execução.',
        dependsOn: ['lint-and-typecheck'],
      },
      {
        name: 'docker-build',
        agentRole: 'ci-cd-specialist',
        promptTemplate: 'Construa a imagem Docker para: {{branch}}\nAmbiente destino: {{environment}}\nValide o Dockerfile e otimize o tamanho da imagem.',
        dependsOn: ['lint-and-typecheck', 'run-tests'],
      },
      {
        name: 'security-scan',
        agentRole: 'security',
        promptTemplate: 'Execute security scan na imagem: {{branch}}\nVerifique dependências vulneráveis e configurações inseguras.',
        dependsOn: ['docker-build'],
      },
      {
        name: 'deploy',
        agentRole: 'deployment-engineer',
        promptTemplate: 'Deploy {{branch}} → {{environment}}\nUse a imagem Docker construída. Aplique manifests Kubernetes.',
        dependsOn: ['security-scan'],
      },
      {
        name: 'post-deploy-validation',
        agentRole: 'monitoring-expert',
        promptTemplate: 'Valide o deploy em {{environment}}.\nVerifique health endpoints, latência e taxa de erros.',
        dependsOn: ['deploy'],
      },
    ],
    timeout: 300000,
    retryPolicy: { maxAttempts: 2, backoffMs: 3000, backoffMultiplier: 2 },
  };

  async execute(input: WorkflowInput, context: AgentContext): Promise<WorkflowExecution> {
    logger.info(`[CiCdPipelineWorkflow] Branch: ${input['branch']} → ${input['environment']}`);
    return defaultExecutor.execute(this, input, context);
  }

  async cancel(executionId: string): Promise<void> {
    logger.warn(`[CiCdPipelineWorkflow] Cancelando: ${executionId}`);
  }
}
