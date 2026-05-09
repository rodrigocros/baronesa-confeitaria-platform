import type { PipelineConfig, PipelineResult } from '../types/common.js';
import type { AgentContext } from '../types/common.js';
import { logger } from '../utils/logger.js';

/**
 * Pipeline adaptativo: ajusta a execução baseado nos resultados de stages anteriores.
 * Ex: se testes cobrem < 80%, adiciona stage de geração de testes automaticamente.
 * Demonstra o uso de IA para decisões dinâmicas no pipeline.
 */
export class AdaptivePipeline {
  constructor(private readonly config: PipelineConfig) {}

  async execute(
    context: AgentContext,
    stageExecutors: Record<string, () => Promise<{ coverage?: number; issues?: number } | unknown>>,
    adaptationRules: Array<{ condition: (results: PipelineResult['stages']) => boolean; addStage: string }>
  ): Promise<PipelineResult> {
    const start = Date.now();
    const stages: PipelineResult['stages'] = [];
    const additionalStages: string[] = [];

    for (const stage of this.config.stages) {
      const stageStart = Date.now();
      try {
        const executor = stageExecutors[stage.name];
        if (executor) await executor();
        stages.push({ stageName: stage.name, success: true, outputs: {}, duration: Date.now() - stageStart });

        for (const rule of adaptationRules) {
          if (rule.condition(stages) && !additionalStages.includes(rule.addStage)) {
            additionalStages.push(rule.addStage);
            logger.info(`[AdaptivePipeline] Stage adicional adicionado: ${rule.addStage}`);
          }
        }
      } catch (error) {
        stages.push({ stageName: stage.name, success: false, outputs: {}, duration: Date.now() - stageStart });
      }
    }

    for (const stageName of additionalStages) {
      const stageStart = Date.now();
      const executor = stageExecutors[stageName];
      try {
        if (executor) await executor();
        stages.push({ stageName, success: true, outputs: { adaptive: {} }, duration: Date.now() - stageStart });
      } catch {
        stages.push({ stageName, success: false, outputs: { adaptive: {} }, duration: Date.now() - stageStart });
      }
    }

    return {
      pipelineName: this.config.name,
      stages,
      success: stages.every((s) => s.success),
      duration: Date.now() - start,
    };
  }
}
