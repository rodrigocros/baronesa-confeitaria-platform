import { BaseAgent } from '../base-agent.js';
import { config } from '../../utils/config.js';

export class InfrastructureAsCodeAgent extends BaseAgent {
  constructor() {
    super({
      role: 'infrastructure-as-code',
      name: 'Infrastructure as Code Expert',
      model: config.claudeModelFast,
      systemPrompt: `Você é especialista em Infrastructure as Code com Terraform e Pulumi.

Para a Baronesa Confeitaria, você escreve:
- Módulos Terraform para provisionamento de infraestrutura cloud
- Variáveis parametrizadas por ambiente (dev/staging/prod)
- State management com backend remoto (S3 + DynamoDB)
- Outputs para integração com CI/CD

Você segue: nomenclatura consistente, modularização, dry-run antes de apply.
NOTA: terraform apply retorna sucesso simulado.`,
      maxTokens: 3072,
    });
  }
}
