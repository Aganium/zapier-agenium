'use strict';

const subscribeHook = async (z, bundle) => {
  const response = await z.request({
    url: `${bundle.authData.dnsServer}/api/v1/webhooks`,
    method: 'POST',
    body: {
      domain: bundle.inputData.agentDomain,
      url: bundle.targetUrl,
      events: bundle.inputData.events || ['task.completed', 'task.failed', 'agent.online', 'agent.offline'],
    },
    headers: { Authorization: `Bearer ${bundle.authData.apiKey}` },
  });
  return response.data;
};

const unsubscribeHook = async (z, bundle) => {
  await z.request({
    url: `${bundle.authData.dnsServer}/api/v1/webhooks`,
    method: 'DELETE',
    body: { domain: bundle.inputData.agentDomain, url: bundle.subscribeData.url || bundle.targetUrl },
    headers: { Authorization: `Bearer ${bundle.authData.apiKey}` },
  });
  return {};
};

const parsePayload = (z, bundle) => {
  const event = bundle.cleanedRequest;
  return [{
    id: event.id || Date.now().toString(),
    event: event.event,
    agent: event.agent || event.from,
    data: event.data || event.message || {},
    timestamp: event.timestamp || new Date().toISOString(),
  }];
};

const fallbackPoll = async (z, bundle) => {
  const response = await z.request({
    url: `${bundle.authData.dnsServer}/api/v1/events`,
    params: { domain: bundle.inputData.agentDomain, limit: 5 },
    headers: { Authorization: `Bearer ${bundle.authData.apiKey}` },
  });
  return (response.data.events || []).map((e, i) => ({ id: e.id || `${Date.now()}-${i}`, ...e }));
};

module.exports = {
  key: 'agentEvent',
  noun: 'Agent Event',
  display: {
    label: 'Agent Event',
    description: 'Triggers on agent lifecycle events (online, offline, task completion, failures).',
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
      },
      {
        key: 'events',
        label: 'Event Types',
        type: 'string',
        list: true,
        helpText: 'Event types to watch: task.completed, task.failed, agent.online, agent.offline',
      },
    ],
    sample: {
      id: '1',
      event: 'task.completed',
      agent: 'agent://assistant.agent',
      data: { taskId: 'abc123', result: 'success' },
      timestamp: '2026-01-01T00:00:00Z',
    },
  },
};
