import type { AgentRole } from '../types/common.js';
import type { IAgent } from '../types/agents.js';
import { BackendArchitectAgent } from './backend/backend-architect.js';
import { ApiDesignAgent } from './backend/api-design-agent.js';
import { DatabaseExpertAgent } from './backend/database-expert.js';
import { SecurityAgent } from './backend/security-agent.js';
import { CodeReviewerBackendAgent } from './backend/code-reviewer-backend.js';
import { UiUxDesignerAgent } from './frontend/ui-ux-designer.js';
import { FrontendDeveloperAgent } from './frontend/frontend-developer.js';
import { AccessibilityExpertAgent } from './frontend/accessibility-expert.js';
import { PerformanceOptimizerAgent } from './frontend/performance-optimizer.js';
import { CodeReviewerFrontendAgent } from './frontend/code-reviewer-frontend.js';
import { DeploymentEngineerAgent } from './devops/deployment-engineer.js';
import { CiCdSpecialistAgent } from './devops/ci-cd-specialist.js';
import { KubernetesExpertAgent } from './devops/kubernetes-expert.js';
import { CloudArchitectAgent } from './devops/cloud-architect.js';
import { MonitoringExpertAgent } from './devops/monitoring-expert.js';
import { InfrastructureAsCodeAgent } from './infrastructure/infrastructure-as-code-expert.js';
import { DatabaseAdministratorAgent } from './infrastructure/database-administrator.js';
import { SecurityArchitectAgent } from './infrastructure/security-architect.js';
import { CostOptimizerAgent } from './infrastructure/cost-optimizer.js';
import { ProjectManagerAgent } from './shared/project-manager.js';
import { QualityAssuranceAgent } from './shared/quality-assurance.js';
import { DocumentationExpertAgent } from './shared/documentation-expert.js';
import { TechnicalWriterAgent } from './shared/technical-writer.js';

export class AgentRegistry {
  private readonly agents = new Map<AgentRole, IAgent>();

  constructor() {
    this.registerDefaults();
  }

  private registerDefaults(): void {
    const defaults: IAgent[] = [
      new BackendArchitectAgent(),
      new ApiDesignAgent(),
      new DatabaseExpertAgent(),
      new SecurityAgent(),
      new CodeReviewerBackendAgent(),
      new UiUxDesignerAgent(),
      new FrontendDeveloperAgent(),
      new AccessibilityExpertAgent(),
      new PerformanceOptimizerAgent(),
      new CodeReviewerFrontendAgent(),
      new DeploymentEngineerAgent(),
      new CiCdSpecialistAgent(),
      new KubernetesExpertAgent(),
      new CloudArchitectAgent(),
      new MonitoringExpertAgent(),
      new InfrastructureAsCodeAgent(),
      new DatabaseAdministratorAgent(),
      new SecurityArchitectAgent(),
      new CostOptimizerAgent(),
      new ProjectManagerAgent(),
      new QualityAssuranceAgent(),
      new DocumentationExpertAgent(),
      new TechnicalWriterAgent(),
    ];
    for (const agent of defaults) {
      this.agents.set(agent.config.role, agent);
    }
  }

  register(agent: IAgent): this {
    this.agents.set(agent.config.role, agent);
    return this;
  }

  get(role: AgentRole): IAgent | undefined {
    return this.agents.get(role);
  }

  getOrFail(role: AgentRole): IAgent {
    const agent = this.agents.get(role);
    if (!agent) throw new Error(`Agent não registrado para o papel: ${role}`);
    return agent;
  }

  has(role: AgentRole): boolean {
    return this.agents.has(role);
  }

  list(): AgentRole[] {
    return Array.from(this.agents.keys());
  }

  getAll(): IAgent[] {
    return Array.from(this.agents.values());
  }

  size(): number {
    return this.agents.size;
  }
}

export const agentRegistry = new AgentRegistry();
