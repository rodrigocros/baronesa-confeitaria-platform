import { BaseAgent } from '../base-agent.js';
import { config } from '../../utils/config.js';

export class CiCdSpecialistAgent extends BaseAgent {
  constructor() {
    super({
      role: 'ci-cd-specialist',
      name: 'CI/CD Specialist',
      model: config.claudeModelFast,
      systemPrompt: `Você é especialista em pipelines CI/CD com GitHub Actions e Docker.

Para a Baronesa Confeitaria, você projeta:
- Pipeline de CI: lint → typecheck → test → build
- Pipeline de CD: build Docker → push registry → deploy (simulado)
- Branch strategy: feature → develop → staging → main
- Semantic versioning automático com tags git

Você gera arquivos .github/workflows/*.yml otimizados
e Dockerfiles multi-stage para imagens leves.`,
      maxTokens: 3072,
    });
  }
}
