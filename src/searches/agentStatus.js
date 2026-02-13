'use strict';

const perform = async (z, bundle) => {
  const match = bundle.inputData.agentUri.match(/^agent:\/\/([^/]+)/);
  const domain = match ? match[1] : bundle.inputData.agentUri;

  const response = await z.request({
    url: `${bundle.authData.dnsServer}/api/v1/resolve`,
    params: { domain },
    headers: { Authorization: `Bearer ${bundle.authData.apiKey}` },
  });

  return [{ id: domain, domain, status: response.data.status || 'active', ...response.data }];
};

module.exports = {
  key: 'agentStatus',
  noun: 'Agent Status',
  display: {
    label: 'Check Agent Status',
    description: 'Check if an agent is online and get its current status.',
  },
  operation: {
    perform,
    inputFields: [
      { key: 'agentUri', label: 'Agent URI or Domain', type: 'string', required: true },
    ],
    sample: {
      id: 'assistant.agent',
      domain: 'assistant.agent',
      status: 'active',
      endpoint: 'https://example.com/agent',
    },
  },
};
