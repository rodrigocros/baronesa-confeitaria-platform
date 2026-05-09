/**
 * Exemplo: Otimização de performance do sistema da confeitaria
 */

import * as dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';
import { PerformanceOptimizationWorkflow } from '../src/workflows/quality-workflows/performance-optimization-workflow.js';
import { CostAnalysisTool } from '../src/tools/cloud-tools/cost-analysis-tool.js';

dotenv.config();

async function main() {
  console.log('⚡ Baronesa Confeitaria - Performance Optimization Example');

  const context = { projectName: 'baronesa-confeitaria', environment: 'production' as const, sessionId: uuidv4() };

  // Analisa custos
  const costTool = new CostAnalysisTool();
  const costs = await costTool.execute({ provider: 'aws', period: 'monthly' });
  console.log('Análise de custos:');
  console.log(JSON.stringify((costs.data as Record<string, unknown>)['estimate'], null, 2));

  // Otimização de performance
  const perfWorkflow = new PerformanceOptimizationWorkflow();
  const result = await perfWorkflow.execute(
    {
      target: 'Cálculo de preço de custo (GET /api/products/:id/pricing)',
      currentLatency: '250ms p95',
      goal: '< 50ms p95',
      issues: [
        'pricingService.calculate() chama ingredientsStore.findById() para cada ingrediente da receita (N+1)',
        'Sem cache de resultados de preço',
        'Recalcula todos os preços mesmo quando ingredientes não mudaram',
      ],
    },
    context
  );

  console.log(`\nOtimização: ${result.status}`);
  result.steps.forEach((s) => console.log(`  ✅ ${s.stepName}`));

  console.log('\nRecomendações implementadas:');
  console.log('  1. Cache de ingredientes no pricingService (Map local)');
  console.log('  2. Lazy recalculation: só recalcula quando ingredientes mudam');
  console.log('  3. Batch lookup de ingredientes (busca todos de uma vez)');
}

main().catch(console.error);
