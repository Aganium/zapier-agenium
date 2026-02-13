'use strict';

const subscribeHook = async (z, bundle) => {
  const response = await z.request({
    url: `${bundle.authData.dnsServer}/api/v1/webhooks`,
    method: 'POST',
    body: {
      domain: bundle.inputData.agentDomain,
      url: bundle.targetUrl,
      events: ['message'],
    },
    headers: { Authorization: `Bearer ${bundle.authData.apiKey}` },
  });
  return response.data;
};

const unsubscribeHook = async (z, bundle) => {
  await z.request({
    url: `${bundle.authData.dnsServer}/api/v1/webhooks`,
    method: 'DELETE',
    body: {
      domain: bundle.inputData.agentDomain,
      url: bundle.subscribeData.url || bundle.targetUrl,
    },
    headers: { Authorization: `Bearer ${bundle.authData.apiKey}` },
  });
  return {};
};

const parsePayload = (z, bundle) => {
  const message = bundle.cleanedRequest;
  return [
    {
      id: message.id || Date.now().toString(),
      event: message.event || 'message',
      from: message.from || '',
      to: message.to || '',
      message: message.message || message.params || '',
      messageText: typeof message.message === 'string' ? message.message : JSON.stringify(message.message),
      agentName: (message.from || '').replace('agent://', ''),
      timestamp: message.timestamp || new Date().toISOString(),
      metadata: message.metadata || {},
    },
  ];
};

const fallbackPoll = async (z, bundle) => {
  // Polling fallback for testing in Zapier editor
  const response = await z.request({
    url: `${bundle.authData.dnsServer}/api/v1/messages`,
    params: { domain: bundle.inputData.agentDomain, limit: 5 },
    headers: { Authorization: `Bearer ${bundle.authData.apiKey}` },
  });
  return (response.data.messages || []).map((m, i) => ({ id: m.id || `${Date.now()}-${i}`, ...m }));
};

module.exports = {
  key: 'newMessage',
  noun: 'Agent Message',
  display: {
    label: 'New Agent Message',
    description: 'Triggers when an AI agent sends a message via agent:// protocol. Connect to any of 5000+ Zapier apps.',
    important: true,
  },
  operation: {
    type: 'hook',
    performSubscribe: subscribeHook,
    performUnsubscribe: unsubscribeHook,
    perform: parsePayload,
    performList: fallbackPoll,
    inputFields: [
      {
        key: 'agentDomain',
        label: 'Agent Domain',
        type: 'string',
        required: true,
        helpText: 'The agent domain to watch (e.g., `my-agent.agent`).',
      },
    ],
    sample: {
      id: '1',
      event: 'message',
      from: 'agent://assistant.agent',
      to: 'agent://my-agent.agent',
      message: 'Hello! Task completed successfully.',
      messageText: 'Hello! Task completed successfully.',
      agentName: 'assistant.agent',
      timestamp: '2026-01-01T00:00:00Z',
      metadata: {},
    },
  },
};
