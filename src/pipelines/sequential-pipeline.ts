import type { PipelineConfig, PipelineResult, PipelineStageResult } from '../types/common.js';
import type { AgentContext } from '../types/common.js';
import { logger } from '../utils/logger.js';

/**
 * Pipeline sequencial: executa cada stage em ordem.
 * Cada stage aguarda o anterior completar.
 * Ideal para: CI/CD pipeline, fluxos com dependências fortes.
 */
export class SequentialPipeline {
  constructor(private readonly config: PipelineConfig) {}

  async execute(
    context: AgentContext,
    stageExecutors: Record<string, () => Promise<unknown>>
  ): Promise<PipelineResult> {
    const start = Date.now();
    const stages: PipelineStageResult[] = [];
    let success = true;

    for (const stage of this.config.stages) {
      const stageStart = Date.now();
      logger.info(`[SequentialPipeline] Executando stage: ${stage.name}`);

      try {
        const executor = stageExecutors[stage.name];
        if (executor) await executor();

        stages.push({
          stageName: stage.name,
          success: true,
          outputs: {},
          duration: Date.now() - stageStart,
        });
      } catch (error) {
        success = false;
        stages.push({
          stageName: stage.name,
          success: false,
          outputs: {},
          duration: Date.now() - stageStart,
        });
        logger.error(`[SequentialPipeline] Stage falhou: ${stage.name}`, { error: String(error) });
        break;
      }
    }

    return {
      pipelineName: this.config.name,
      stages,
      success,
      duration: Date.now() - start,
    };
  }
}
