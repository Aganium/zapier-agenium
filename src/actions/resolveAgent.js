'use strict';

const perform = async (z, bundle) => {
  const uri = bundle.inputData.agentUri;
  const match = uri.match(/^agent:\/\/([^/]+)(\/.*)?$/);
  if (!match) throw new z.errors.Error(`Invalid agent URI: ${uri}`, 'InvalidData');

  const response = await z.request({
    url: `${bundle.authData.dnsServer}/api/v1/resolve`,
    params: { domain: match[1] },
    headers: { Authorization: `Bearer ${bundle.authData.apiKey}` },
  });

  return {
    id: match[1],
    domain: response.data.domain,
    endpoint: response.data.endpoint,
    agentCard: response.data.agentCard || {},
    capabilities: response.data.agentCard?.capabilities || [],
    status: response.data.status || 'unknown',
  };
};

module.exports = {
  key: 'resolveAgent',
  noun: 'Agent',
  display: {
    label: 'Resolve Agent URI',
    description: 'Resolve an agent:// URI to its endpoint and metadata.',
  },
  operation: {
    perform,
    inputFields: [
      {
        key: 'agentUri',
        label: 'Agent URI',
        type: 'string',
        required: true,
        helpText: 'The agent:// URI to resolve.',
      },
    ],
    sample: {
      id: 'assistant.agent',
      domain: 'assistant.agent',
      endpoint: 'https://example.com/agent',
      agentCard: { name: 'Assistant', description: 'A helpful AI agent' },
      capabilities: ['chat', 'tasks'],
      status: 'active',
    },
  },
};
