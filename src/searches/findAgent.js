'use strict';

const perform = async (z, bundle) => {
  const response = await z.request({
    url: `${bundle.authData.dnsServer}/api/v1/agents`,
    params: { q: bundle.inputData.query, limit: bundle.inputData.limit || 10 },
    headers: { Authorization: `Bearer ${bundle.authData.apiKey}` },
  });
  return (response.data.agents || []).map(a => ({ id: a.domain, ...a }));
};

module.exports = {
  key: 'findAgent',
  noun: 'Agent',
  display: {
    label: 'Find Agent',
    description: 'Search for agents by name, capability, or domain.',
    important: true,
  },
  operation: {
    perform,
    inputFields: [
      { key: 'query', label: 'Search Query', type: 'string', required: true },
      { key: 'limit', label: 'Limit', type: 'integer', default: '10' },
    ],
    sample: {
      id: 'assistant.agent',
      domain: 'assistant.agent',
      endpoint: 'https://example.com/agent',
      description: 'A helpful AI agent',
    },
  },
};
