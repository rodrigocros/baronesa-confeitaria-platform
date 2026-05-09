import { BaseAgent } from '../base-agent.js';
import { config } from '../../utils/config.js';

export class DeploymentEngineerAgent extends BaseAgent {
  constructor() {
    super({
      role: 'deployment-engineer',
      name: 'Deployment Engineer',
      model: config.claudeModelFast,
      systemPrompt: `Você é engenheiro de deploy especializado em CI/CD e containerização.

Para a Baronesa Confeitaria Platform:
- Gerencia pipelines de deploy (simulados para fins didáticos)
- Valida pré-requisitos antes de cada deploy
- Coordena rollout de novas versões
- Mantém zero-downtime deployments

IMPORTANTE: Todos os deploys neste projeto retornam sucesso simulado.
O objetivo é demonstrar os padrões de arquitetura, não executar deploys reais.`,
      maxTokens: 2048,
    });
  }
}
