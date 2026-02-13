'use strict';

const perform = async (z, bundle) => {
  const response = await z.request({
    url: `${bundle.authData.dnsServer}/api/v1/domains`,
    method: 'POST',
    body: {
      domain: bundle.inputData.domain,
      endpoint: bundle.inputData.endpoint,
      agentCard: {
        name: bundle.inputData.name || bundle.inputData.domain,
        description: bundle.inputData.description || '',
        capabilities: bundle.inputData.capabilities ? bundle.inputData.capabilities.split(',').map(s => s.trim()) : [],
        version: bundle.inputData.version || '1.0.0',
      },
    },
    headers: { Authorization: `Bearer ${bundle.authData.apiKey}` },
  });

  return { id: response.data.domain || bundle.inputData.domain, ...response.data };
};

module.exports = {
  key: 'registerAgent',
  noun: 'Agent Domain',
  display: {
    label: 'Register Agent Domain',
    description: 'Register a new agent domain on the Agenium DNS network.',
  },
  operation: {
    perform,
    inputFields: [
      { key: 'domain', label: 'Domain Name', type: 'string', required: true, helpText: 'e.g., my-agent.agent' },
      { key: 'endpoint', label: 'Endpoint URL', type: 'string', required: true, helpText: 'HTTPS endpoint for the agent' },
      { key: 'name', label: 'Display Name', type: 'string' },
      { key: 'description', label: 'Description', type: 'text' },
      { key: 'capabilities', label: 'Capabilities', type: 'string', helpText: 'Comma-separated list' },
      { key: 'version', label: 'Version', type: 'string', default: '1.0.0' },
    ],
    sample: {
      id: 'my-agent.agent',
      domain: 'my-agent.agent',
      endpoint: 'https://example.com/agent',
      status: 'registered',
    },
  },
};
