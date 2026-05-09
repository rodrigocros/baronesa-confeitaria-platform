import { v4 as uuidv4 } from 'uuid';
import type { PipelineConfig, PipelineResult } from '../types/common.js';
import type { AgentContext } from '../types/common.js';
import { DevelopmentOrchestrator } from '../orchestrators/development-orchestrator.js';
import { DeploymentOrchestrator } from '../orchestrators/deployment-orchestrator.js';
import { logger } from '../utils/logger.js';

/**
 * Pipeline de orquestração: coordena múltiplos orquestradores.
 * Combina desenvolvimento + deploy em um único pipeline end-to-end.
 * Este é o pipeline de mais alto nível da plataforma.
 */
export class OrchestrationPipeline {
  private readonly devOrchestrator = new DevelopmentOrchestrator();
  private readonly deployOrchestrator = new DeploymentOrchestrator();

  constructor(private readonly config: PipelineConfig) {}

  async execute(
    input: Record<string, unknown>,
    context: AgentContext
  ): Promise<PipelineResult> {
    const start = Date.now();
    logger.info(`[OrchestrationPipeline] Iniciando: ${this.config.name}`);

    const devTask = {
      id: uuidv4(),
      name: `Dev: ${input['featureName'] ?? 'feature'}`,
      description: `Desenvolvimento da feature: ${input['featureName']}`,
      requiredAgents: ['backend-architect', 'frontend-developer', 'quality-assurance'] as never[],
      priority: 'high' as const,
      context,
      input,
    };

    const deployTask = {
      id: uuidv4(),
      name: `Deploy: ${input['version'] ?? '1.0.0'}`,
      description: `Deploy versão ${input['version']} para ${context.environment}`,
      requiredAgents: ['deployment-engineer', 'kubernetes-expert'] as never[],
      priority: 'high' as const,
      context,
      input,
    };

    const [devResult, deployResult] = await Promise.all([
      this.devOrchestrator.execute(devTask),
      this.deployOrchestrator.execute(deployTask),
    ]);

    return {
      pipelineName: this.config.name,
      stages: [
        { stageName: 'development', success: devResult.success, outputs: {}, duration: 0 },
        { stageName: 'deployment', success: deployResult.success, outputs: {}, duration: 0 },
      ],
      success: devResult.success && deployResult.success,
      duration: Date.now() - start,
    };
  }
}
