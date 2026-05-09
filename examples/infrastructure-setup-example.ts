/**
 * Exemplo: Setup de infraestrutura para a Baronesa Confeitaria (simulado)
 */

import * as dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';
import { InfrastructureSetupWorkflow } from '../src/workflows/deployment-workflows/infrastructure-setup-workflow.js';
import { TerraformApplyTool } from '../src/tools/deployment-tools/terraform-apply-tool.js';

dotenv.config();

async function main() {
  console.log('🏗️ Baronesa Confeitaria - Infrastructure Setup Example');
  console.log('NOTA: Operações de infra são 100% simuladas\n');

  const context = { projectName: 'baronesa-confeitaria', environment: 'staging' as const, sessionId: uuidv4() };

  // Setup de infraestrutura via workflow
  const infraWorkflow = new InfrastructureSetupWorkflow();
  const result = await infraWorkflow.execute({ environment: 'staging', provider: 'aws' }, context);

  console.log('Infrastructure Setup:');
  result.steps.forEach((s) => console.log(`  ✅ ${s.stepName}: ${s.output?.content.substring(0, 80)}`));

  // Terraform apply simulado
  const terraform = new TerraformApplyTool();
  const tfResult = await terraform.execute({ workspace: 'staging', autoApprove: false });
  console.log('\nTerraform Apply (simulado):');
  const data = tfResult.data as Record<string, unknown>;
  console.log(`  Recursos criados: ${data['resourcesCreated']}`);
  console.log(`  Recursos modificados: ${data['resourcesModified']}`);
  console.log(`  API URL: ${(data['outputs'] as Record<string, string>)['api_url']}`);
}

main().catch(console.error);
