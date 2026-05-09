/**
 * Baronesa Confeitaria — Platform Entry Point
 *
 * Demonstra a arquitetura multi-agente Claude em ação:
 * - Workflows que executam agentes reais (ou simulados sem API key)
 * - Orquestrador de desenvolvimento com tool_use (24 agentes como tools)
 * - Orquestrador de deploy com pipeline coordenado por Claude
 * - AgentRegistry com todos os 23 agentes registrados
 *
 * Execute com: npm run platform
 */

import * as dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';
import { DevelopmentOrchestrator } from './orchestrators/development-orchestrator.js';
import { DeploymentOrchestrator } from './orchestrators/deployment-orchestrator.js';
import { FeatureDevelopmentWorkflow } from './workflows/development-workflows/feature-development-workflow.js';
import { CodeReviewWorkflow } from './workflows/development-workflows/code-review-workflow.js';
import { SecurityAuditWorkflow } from './workflows/quality-workflows/security-audit-workflow.js';
import { agentRegistry } from './agents/registry.js';
import { logger } from './utils/logger.js';
import { metrics } from './utils/metrics.js';
import type { AgentContext } from './types/common.js';

dotenv.config();

async function runPlatformDemo(): Promise<void> {
  logger.info('🍰 Baronesa Confeitaria — Plataforma Multi-Agente Claude');
  logger.info('='.repeat(60));

  const hasApiKey = !!process.env['ANTHROPIC_API_KEY'];
  if (!hasApiKey) {
    logger.warn('⚠️  ANTHROPIC_API_KEY não configurada — usando modo simulação.');
    logger.warn('   Configure no .env para usar o Claude real.');
    logger.info('');
  }

  logger.info(`📦 AgentRegistry: ${agentRegistry.size()} agentes registrados`);
  logger.info(`   Papéis: ${agentRegistry.list().join(', ')}`);
  logger.info('');

  const context: AgentContext = {
    projectName: 'baronesa-confeitaria',
    environment: 'development',
    sessionId: uuidv4(),
    metadata: { version: '1.0.0', demo: true },
  };

  // ─── DEMO 1: Workflow de Feature ───────────────────────────────────────────
  logger.info('📋 DEMO 1: FeatureDevelopmentWorkflow');
  logger.info('   Agentes chamados: backend-architect → api-design → code-reviewer → quality-assurance');

  const featureWorkflow = new FeatureDevelopmentWorkflow();
  const featureResult = await featureWorkflow.execute(
    {
      featureName: 'Exportação de ficha técnica em PDF',
      context: 'Permitir ao confeiteiro exportar a ficha técnica completa de um produto (ingredientes, quantidades, custos e preço de venda) em formato PDF.',
    },
    context
  );

  logger.info(`   Status: ${featureResult.status === 'completed' ? '✅' : '❌'} ${featureResult.status}`);
  logger.info(`   Steps executados: ${featureResult.steps.length}`);
  featureResult.steps.forEach((step) => {
    const agentName = agentRegistry.get(step.agentRole)?.config.name ?? step.agentRole;
    logger.info(`     • ${step.stepName} [${agentName}]: ${step.status}`);
  });
  logger.info('');

  // ─── DEMO 2: Code Review Workflow ──────────────────────────────────────────
  logger.info('🔍 DEMO 2: CodeReviewWorkflow');
  logger.info('   4 agentes em paralelo: backend-review + frontend-review + security + QA');

  const reviewWorkflow = new CodeReviewWorkflow();
  const reviewResult = await reviewWorkflow.execute(
    {
      codeDescription: 'PricingService + Products API routes',
      prUrl: 'https://github.com/baronesa/app/pull/42',
    },
    context
  );

  logger.info(`   Status: ${reviewResult.status === 'completed' ? '✅' : '❌'} ${reviewResult.status}`);
  logger.info(`   Revisores: ${reviewResult.steps.map((s) => s.agentRole).join(', ')}`);
  logger.info('');

  // ─── DEMO 3: Orquestrador de Desenvolvimento (Claude tool_use) ─────────────
  logger.info('🤖 DEMO 3: DevelopmentOrchestrator (24 agentes como Claude tools)');
  if (hasApiKey) {
    logger.info('   Claude decide quais agentes chamar e em que ordem!');
  } else {
    logger.info('   [Simulação] Claude não disponível, usando agentes diretamente');
  }

  const devOrchestrator = new DevelopmentOrchestrator();
  const devResult = await devOrchestrator.execute({
    id: uuidv4(),
    name: 'Implementar margem de contribuição nos produtos',
    description: 'Adicionar cálculo e exibição de margem de contribuição além do markup na ficha técnica de produtos da Baronesa Confeitaria.',
    requiredAgents: ['backend-architect', 'frontend-developer', 'quality-assurance'],
    priority: 'high',
    context,
    input: {
      feature: 'margem-contribuicao',
      description: 'Calcular margem = (salePrice - totalVariableCost) / salePrice * 100',
    },
  });

  logger.info(`   Status: ${devResult.success ? '✅ Sucesso' : '❌ Falha'}`);
  logger.info(`   Agentes utilizados: ${devResult.workflowResults.length}`);
  logger.info(`   Resumo: ${devResult.summary.substring(0, 150)}${devResult.summary.length > 150 ? '...' : ''}`);
  logger.info('');

  // ─── DEMO 4: Security Audit Workflow ───────────────────────────────────────
  logger.info('🔒 DEMO 4: SecurityAuditWorkflow');

  const securityWorkflow = new SecurityAuditWorkflow();
  const securityResult = await securityWorkflow.execute(
    { auditScope: 'baronesa-confeitaria-api' },
    { ...context, environment: 'production' }
  );

  logger.info(`   Status: ${securityResult.status === 'completed' ? '✅' : '❌'} ${securityResult.status}`);
  logger.info(`   Stages: ${securityResult.steps.map((s) => s.stepName).join(' → ')}`);
  logger.info('');

  // ─── DEMO 5: Deploy Pipeline (Claude tool_use) ─────────────────────────────
  logger.info('🚀 DEMO 5: DeploymentOrchestrator → Production');
  if (hasApiKey) {
    logger.info('   Claude coordena: security scan → docker build → k8s deploy → health check');
  }

  const deployOrchestrator = new DeploymentOrchestrator();
  const deployResult = await deployOrchestrator.execute({
    id: uuidv4(),
    name: 'Deploy v1.1.0 → Production',
    description: 'Deploy da versão 1.1.0 com feature de exportação de ficha técnica para produção.',
    requiredAgents: ['deployment-engineer', 'kubernetes-expert', 'monitoring-expert'],
    priority: 'critical',
    context: { ...context, environment: 'production' },
    input: { version: '1.1.0', environment: 'production' },
  });

  logger.info(`   Status: ${deployResult.success ? '✅ Sucesso' : '❌ Falha'}`);
  logger.info(`   Stages executados: ${deployResult.workflowResults.length}`);
  logger.info(`   ${deployResult.summary.split('\n')[0]}`);
  logger.info('');

  // ─── Métricas ───────────────────────────────────────────────────────────────
  logger.info('📊 Métricas da sessão:');
  metrics.dump();

  logger.info('');
  logger.info('✅ Platform demo concluída!');
  logger.info('');
  logger.info('💡 Para usar o sistema de gestão da confeitaria:');
  logger.info('   npm run dev          → Backend (3001) + Frontend (5173)');
  logger.info('   npm run dev:api      → Apenas backend');
  logger.info('   npm test             → 14 testes');
  logger.info('');
  logger.info('💡 Para ativar agentes reais com Claude:');
  logger.info('   cp .env.example .env && echo "ANTHROPIC_API_KEY=sk-..." >> .env');
}

runPlatformDemo().catch((err) => {
  logger.error('Falha ao executar platform demo', { error: String(err) });
  process.exit(1);
});
