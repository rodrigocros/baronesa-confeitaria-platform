import type { PipelineConfig, PipelineResult, PipelineStageResult } from '../types/common.js';
import type { AgentContext } from '../types/common.js';
import { logger } from '../utils/logger.js';

/**
 * Pipeline paralelo: executa stages marcados como parallel=true simultaneamente.
 * Stages não-paralelos aguardam os anteriores completar.
 * Ideal para: execução paralela de backend + frontend + security.
 */
export class ParallelPipeline {
  constructor(private readonly config: PipelineConfig) {}

  async execute(
    context: AgentContext,
    stageExecutors: Record<string, () => Promise<unknown>>
  ): Promise<PipelineResult> {
    const start = Date.now();
    const stages: PipelineStageResult[] = [];

    const groups = this.groupParallelStages();

    for (const group of groups) {
      const stageStart = Date.now();
      const isParallel = group.length > 1;

      logger.info(`[ParallelPipeline] Executando ${isParallel ? 'paralelo' : 'sequencial'}: ${group.map((s) => s.name).join(', ')}`);

      const results = await Promise.allSettled(
        group.map(async (stage) => {
          const executor = stageExecutors[stage.name];
          if (executor) await executor();
          return stage.name;
        })
      );

      results.forEach((result, i) => {
        stages.push({
          stageName: group[i]!.name,
          success: result.status === 'fulfilled',
          outputs: {},
          duration: Date.now() - stageStart,
        });
      });
    }

    return {
      pipelineName: this.config.name,
      stages,
      success: stages.every((s) => s.success),
      duration: Date.now() - start,
    };
  }

  private groupParallelStages() {
    const groups: PipelineConfig['stages'][] = [];
    let currentGroup: PipelineConfig['stages'] = [];

    for (const stage of this.config.stages) {
      if (stage.parallel) {
        currentGroup.push(stage);
      } else {
        if (currentGroup.length > 0) {
          groups.push(currentGroup);
          currentGroup = [];
        }
        groups.push([stage]);
      }
    }
    if (currentGroup.length > 0) groups.push(currentGroup);
    return groups;
  }
}
