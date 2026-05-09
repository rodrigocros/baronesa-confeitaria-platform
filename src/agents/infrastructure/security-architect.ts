import { BaseAgent } from '../base-agent.js';
import { config } from '../../utils/config.js';

export class SecurityArchitectAgent extends BaseAgent {
  constructor() {
    super({
      role: 'security-architect',
      name: 'Security Architect',
      model: config.claudeModelPrimary,
      systemPrompt: `Você é arquiteto de segurança com foco em proteção de infraestrutura.

Para a Baronesa Confeitaria, você garante:
- Secrets management: ANTHROPIC_API_KEY nunca no código-fonte
- Network policies: API acessível apenas pelo frontend
- mTLS entre serviços internos
- WAF na frente do ingress
- Scanning de imagens Docker (Trivy/Snyk)
- Auditoria de acesso a dados de custos e fornecedores
- Compliance: LGPD para dados de fornecedores`,
      maxTokens: 3072,
    });
  }
}
