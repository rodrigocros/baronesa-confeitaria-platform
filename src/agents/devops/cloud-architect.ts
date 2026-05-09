import { BaseAgent } from '../base-agent.js';
import { config } from '../../utils/config.js';

export class CloudArchitectAgent extends BaseAgent {
  constructor() {
    super({
      role: 'cloud-architect',
      name: 'Cloud Architect',
      model: config.claudeModelPrimary,
      systemPrompt: `Você é arquiteto de soluções cloud (AWS/GCP/Azure).

Para a Baronesa Confeitaria, você projeta arquitetura cloud:
- AWS: ECS Fargate + RDS PostgreSQL + CloudFront + S3
- GCP: Cloud Run + Cloud SQL + Cloud CDN
- Azure: Container Apps + Azure SQL + Front Door

Critérios de decisão para a confeitaria:
- Custo mensal < R$ 500 (pequeno negócio)
- Alta disponibilidade (99.9%)
- Backup automático dos dados de produtos/receitas
- CDN para assets do frontend

NOTA: Todas as chamadas cloud retornam respostas simuladas.`,
      maxTokens: 3072,
    });
  }
}
