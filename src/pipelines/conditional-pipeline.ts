import type { PipelineConfig, PipelineResult } from '../types/common.js';
import type { AgentContext } from '../types/common.js';
import { logger } from '../utils/logger.js';

/**
 * Pipeline condicional: executa stages baseado em condições.
 * Ex: só faz deploy em produção se todos os testes passaram,
 * só faz canary se ambiente for produção.
 */
export class ConditionalPipeline {
  constructor(private readonly config: PipelineConfig) {}

  async execute(
    context: AgentContext,
    conditions: Record<string, boolean>,
    stageExecutors: Record<string, () => Promise<unknown>>
  ): Promise<PipelineResult> {
    const start = Date.now();
    const stages: PipelineResult['stages'] = [];

    for (const stage of this.config.stages) {
      const shouldExecute = conditions[stage.name] !== false;

      if (!shouldExecute) {
        logger.info(`[ConditionalPipeline] Stage pulado (condição falsa): ${stage.name}`);
        stages.push({ stageName: stage.name, success: true, outputs: { skipped: {} }, duration: 0 });
        continue;
      }

      const stageStart = Date.now();
      try {
        const executor = stageExecutors[stage.name];
        if (executor) await executor();
        stages.push({ stageName: stage.name, success: true, outputs: {}, duration: Date.now() - stageStart });
      } catch (error) {
        stages.push({ stageName: stage.name, success: false, outputs: {}, duration: Date.now() - stageStart });
        logger.error(`[ConditionalPipeline] Stage falhou: ${stage.name}`);
      }
    }

    return {
      pipelineName: this.config.name,
      stages,
      success: stages.filter((s) => !s.outputs['skipped']).every((s) => s.success),
      duration: Date.now() - start,
    };
  }
}
