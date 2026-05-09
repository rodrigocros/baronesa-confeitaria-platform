export const toolsConfig = {
  defaultTimeout: 30000,
  simulatedTools: [
    'docker-build', 'kubernetes-deploy', 'terraform-apply',
    'aws-cli', 'gcp-cli', 'azure-cli',
    'github-mcp', 'gitlab-mcp', 'jira-mcp', 'slack-mcp',
  ],
  realTools: [
    'code-analysis', 'testing', 'lint', 'security-scan',
    'prometheus', 'cost-analysis',
  ],
};
