import { v4 as uuidv4 } from 'uuid';
import type { AgentContext, AgentResponse } from '../types/common.js';
import type {
  IWorkflow,
  WorkflowExecution,
  WorkflowInput,
  WorkflowStepDefinition,
  WorkflowStepExecution,
  StepCondition,
} from '../types/workflows.js';
import type { AgentRegistry } from '../agents/registry.js';
import { logger } from '../utils/logger.js';
import { metrics } from '../utils/metrics.js';

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class WorkflowExecutor {
  constructor(private readonly registry: AgentRegistry) {}

  async execute(
    workflow: IWorkflow,
    input: WorkflowInput,
    context: AgentContext
  ): Promise<WorkflowExecution> {
    const id = uuidv4();
    const startedAt = new Date();
    const stepOutputs: Record<string, AgentResponse> = {};
    const stepExecutions: WorkflowStepExecution[] = [];

    logger.info(`[WorkflowExecutor] Iniciando: ${workflow.definition.name}`, { id });
    metrics.increment('workflow.started', { name: workflow.definition.name });

    const orderedSteps = this.topologicalSort(workflow.definition.steps);
    let workflowFailed = false;

    for (const step of orderedSteps) {
      if (workflowFailed) break;

      if (step.condition && !this.evaluateCondition(step.condition, stepOutputs)) {
        logger.info(`[WorkflowExecutor] Step pulado (condição falsa): ${step.name}`);
        continue;
      }

      const stepStart = new Date();
      const maxAttempts = workflow.definition.retryPolicy?.maxAttempts ?? 1;
      let attempts = 0;
      let stepOutput: AgentResponse | undefined;
      let stepError: string | undefined;

      const prompt = this.buildPrompt(step.promptTemplate, input, stepOutputs);

      while (attempts < maxAttempts) {
        attempts++;
        try {
          const agent = this.registry.getOrFail(step.agentRole);
          stepOutput = await agent.process(prompt, { context });
          metrics.increment('workflow.step.completed', {
            workflow: workflow.definition.name,
            step: step.name,
          });
          break;
        } catch (err) {
          stepError = String(err);
          logger.warn(
            `[WorkflowExecutor] Step "${step.name}" falhou (tentativa ${attempts}/${maxAttempts})`,
            { error: stepError }
          );
          if (attempts < maxAttempts) {
            const backoffMs = workflow.definition.retryPolicy?.backoffMs ?? 1000;
            const multiplier = workflow.definition.retryPolicy?.backoffMultiplier ?? 2;
            await sleep(backoffMs * Math.pow(multiplier, attempts - 1));
          }
        }
      }

      if (stepOutput) {
        stepOutputs[step.name] = stepOutput;
      } else if (!step.retryOnFailure) {
        workflowFailed = true;
        metrics.increment('workflow.step.failed', {
          workflow: workflow.definition.name,
          step: step.name,
        });
      }

      stepExecutions.push({
        stepName: step.name,
        agentRole: step.agentRole,
        status: stepOutput ? 'completed' : 'failed',
        startedAt: stepStart,
        completedAt: new Date(),
        input: prompt,
        output: stepOutput,
        attempts,
        error: stepError,
      });
    }

    const success =
      !workflowFailed && stepExecutions.every((s) => s.status === 'completed');

    metrics.increment(success ? 'workflow.completed' : 'workflow.failed', {
      name: workflow.definition.name,
    });

    logger.info(
      `[WorkflowExecutor] ${success ? '✅ Concluído' : '❌ Falhou'}: ${workflow.definition.name}`,
      { id, steps: stepExecutions.length, duration: Date.now() - startedAt.getTime() }
    );

    return {
      id,
      workflowName: workflow.definition.name,
      status: success ? 'completed' : 'failed',
      context,
      startedAt,
      completedAt: new Date(),
      steps: stepExecutions,
      outputs: stepOutputs,
      error: workflowFailed ? 'Um ou mais steps críticos falharam' : undefined,
    };
  }

  private topologicalSort(steps: WorkflowStepDefinition[]): WorkflowStepDefinition[] {
    const sorted: WorkflowStepDefinition[] = [];
    const visited = new Set<string>();
    const stepMap = new Map(steps.map((s) => [s.name, s]));

    const visit = (step: WorkflowStepDefinition) => {
      if (visited.has(step.name)) return;
      visited.add(step.name);
      for (const depName of step.dependsOn ?? []) {
        const dep = stepMap.get(depName);
        if (dep) visit(dep);
      }
      sorted.push(step);
    };

    for (const step of steps) visit(step);
    return sorted;
  }

  private buildPrompt(
    template: string,
    input: WorkflowInput,
    outputs: Record<string, AgentResponse>
  ): string {
    let prompt = template;
    for (const [key, value] of Object.entries(input)) {
      prompt = prompt.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), String(value ?? ''));
    }

    const previousOutputs = Object.entries(outputs);
    if (previousOutputs.length > 0) {
      const ctx = previousOutputs
        .map(([name, resp]) => `### ${name}\n${resp.content.substring(0, 600)}`)
        .join('\n\n');
      prompt += `\n\n---\n**Contexto das etapas anteriores:**\n${ctx}`;
    }

    return prompt;
  }

  private evaluateCondition(
    condition: StepCondition,
    outputs: Record<string, AgentResponse>
  ): boolean {
    const resp = outputs[condition.field];
    const value = resp?.content;
    switch (condition.operator) {
      case 'exists':
        return value !== undefined;
      case 'not-exists':
        return value === undefined;
      case 'equals':
        return value === String(condition.value);
      case 'contains':
        return value?.includes(String(condition.value)) ?? false;
      default:
        return true;
    }
  }
}

import { agentRegistry } from '../agents/registry.js';
export const defaultExecutor = new WorkflowExecutor(agentRegistry);
