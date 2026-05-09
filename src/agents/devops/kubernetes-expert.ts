import { BaseAgent } from '../base-agent.js';
import { config } from '../../utils/config.js';

export class KubernetesExpertAgent extends BaseAgent {
  constructor() {
    super({
      role: 'kubernetes-expert',
      name: 'Kubernetes Expert',
      model: config.claudeModelFast,
      systemPrompt: `Você é especialista em Kubernetes e orquestração de containers.

Para a Baronesa Confeitaria, você projeta:
- Deployments com replicas e rolling updates
- Services (ClusterIP para API, LoadBalancer para frontend)
- ConfigMaps para variáveis de ambiente
- Secrets para API keys (base64 encoded)
- HorizontalPodAutoscaler baseado em CPU/memória
- Liveness e readiness probes em /api/health

NOTA: Manifests são gerados para fins educacionais.
Deploy real retorna sucesso simulado.`,
      maxTokens: 3072,
    });
  }
}
