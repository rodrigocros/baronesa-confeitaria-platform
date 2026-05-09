/**
 * Exemplo: Desenvolvimento de nova feature com multi-agentes
 * Feature: Exportação de ficha técnica em PDF para a Baronesa Confeitaria
 */

import * as dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';
import { DevelopmentOrchestrator } from '../src/orchestrators/development-orchestrator.js';
import { FeatureDevelopmentWorkflow } from '../src/workflows/development-workflows/feature-development-workflow.js';

dotenv.config();

async function main() {
  const context = {
    projectName: 'baronesa-confeitaria',
    environment: 'development' as const,
    sessionId: uuidv4(),
  };

  console.log('🍰 Baronesa Confeitaria - Feature Development Example');
  console.log('='.repeat(50));

  // Abordagem 1: Usando workflow diretamente
  console.log('\n📋 Abordagem 1: Workflow direto');
  const workflow = new FeatureDevelopmentWorkflow();
  const result = await workflow.execute(
    {
      featureName: 'Exportação de Ficha Técnica em PDF',
      context: `
        A Baronesa Confeitaria precisa exportar fichas técnicas de produtos em PDF.
        A ficha deve incluir:
        - Nome do produto e descrição
        - Lista de ingredientes com quantidades e unidades
        - Breakdown de custos por ingrediente
        - Custo total, markup e preço de venda
        - Margem de lucro

        Tecnologias: Node.js, Express, TypeScript, puppeteer ou pdfkit
        Deve integrar com a API existente GET /api/products/:id/pricing
      `,
    },
    context
  );

  console.log(`Status: ${result.status}`);
  console.log(`Steps executados: ${result.steps.length}`);
  result.steps.forEach((step) => {
    console.log(`  ✓ ${step.stepName}: ${step.output?.content.substring(0, 80)}...`);
  });

  // Abordagem 2: Via orquestrador (coordena múltiplos workflows)
  console.log('\n🎯 Abordagem 2: Via orquestrador');
  const orchestrator = new DevelopmentOrchestrator();
  const orchResult = await orchestrator.execute({
    id: uuidv4(),
    name: 'Feature: Exportação PDF',
    description: 'Implementar exportação de ficha técnica em PDF',
    requiredAgents: ['backend-architect', 'frontend-developer', 'quality-assurance'],
    priority: 'high',
    context,
    input: {
      featureName: 'PDF Export',
      endpoint: 'GET /api/products/:id/pdf',
      library: 'pdfkit',
    },
  });

  console.log(`Orquestrador: ${orchResult.success ? '✅ Sucesso' : '❌ Falha'}`);
  console.log(`Summary: ${orchResult.summary.substring(0, 200)}`);
}

main().catch(console.error);
