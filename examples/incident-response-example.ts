/**
 * Exemplo: Resposta a incidente - API retornando preços incorretos
 */

import * as dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';
import { IncidentResponseWorkflow } from '../src/workflows/operational-workflows/incident-response-workflow.js';
import { AlertTool } from '../src/tools/monitoring-tools/alert-tool.js';

dotenv.config();

async function main() {
  console.log('🚨 Baronesa Confeitaria - Incident Response Example');

  const context = { projectName: 'baronesa-confeitaria', environment: 'production' as const, sessionId: uuidv4() };

  // 1. Dispara alerta
  const alertTool = new AlertTool();
  const alert = await alertTool.execute({
    type: 'high-error-rate',
    severity: 'critical',
    message: 'API /api/products/:id/pricing retornando NaN em 15% das requisições - possível divisão por zero em yieldQuantity=0',
  });
  console.log('Alerta disparado:', (alert.data as { alertId: string }).alertId);

  // 2. Workflow de resposta
  const incidentWorkflow = new IncidentResponseWorkflow();
  const result = await incidentWorkflow.execute(
    {
      incident: 'Preços NaN em produtos com yieldQuantity=0',
      severity: 'critical',
      affectedEndpoints: ['/api/products/:id/pricing'],
      rootCause: 'Divisão por zero quando yieldQuantity não é validado',
      fix: 'Adicionar validação: yieldQuantity = Math.max(1, yieldQuantity)',
    },
    context
  );

  console.log(`\nResposta ao incidente: ${result.status}`);
  result.steps.forEach((s) => console.log(`  ${s.status === 'completed' ? '✅' : '❌'} ${s.stepName}`));
}

main().catch(console.error);
