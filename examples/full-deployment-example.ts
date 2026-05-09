/**
 * Exemplo: Deploy completo (simulado) da Baronesa Confeitaria
 * Demonstra o pipeline CI/CD completo: build → test → deploy
 */

import * as dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';
import { DeploymentOrchestrator } from '../src/orchestrators/deployment-orchestrator.js';
import { CiCdPipelineWorkflow } from '../src/workflows/deployment-workflows/ci-cd-pipeline-workflow.js';
import { BlueGreenDeploymentWorkflow } from '../src/workflows/deployment-workflows/blue-green-deployment-workflow.js';

dotenv.config();

async function main() {
  console.log('🚀 Baronesa Confeitaria - Full Deployment Example');
  console.log('NOTA: Todos os deploys retornam sucesso simulado\n');

  const context = {
    projectName: 'baronesa-confeitaria',
    environment: 'production' as const,
    sessionId: uuidv4(),
  };

  // Stage 1: CI/CD Pipeline
  console.log('Stage 1: CI/CD Pipeline');
  const cicd = new CiCdPipelineWorkflow();
  const cicdResult = await cicd.execute({ branch: 'main', version: '1.2.0', environment: 'production' }, context);
  console.log(`CI/CD: ${cicdResult.status} (${cicdResult.steps.length} stages)`);

  // Stage 2: Blue-Green Deploy
  console.log('\nStage 2: Blue-Green Deployment');
  const bgDeploy = new BlueGreenDeploymentWorkflow();
  const bgResult = await bgDeploy.execute({ version: '1.2.0', environment: 'production' }, context);
  console.log(`Blue-Green: ${bgResult.status} (${bgResult.steps.length} stages)`);

  // Stage 3: Via orquestrador de deploy
  console.log('\nStage 3: Deploy Orchestrator');
  const deployOrch = new DeploymentOrchestrator();
  const deployResult = await deployOrch.execute({
    id: uuidv4(),
    name: 'Production Deploy v1.2.0',
    description: 'Deploy da versão 1.2.0 com ficha técnica PDF',
    requiredAgents: ['deployment-engineer', 'kubernetes-expert', 'monitoring-expert'],
    priority: 'critical',
    context,
    input: { version: '1.2.0', environment: 'production', image: 'baronesa-api:1.2.0' },
  });

  console.log(`\n✅ Deploy Completo!`);
  console.log(deployResult.summary);
}

main().catch(console.error);
