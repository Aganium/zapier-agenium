'use strict';

const perform = async (z, bundle) => {
  // Step 1: Resolve agent URI
  const uri = bundle.inputData.agentUri;
  const match = uri.match(/^agent:\/\/([^/]+)(\/.*)?$/);
  if (!match) throw new z.errors.Error(`Invalid agent URI: ${uri}`, 'InvalidData');

  const resolveResponse = await z.request({
    url: `${bundle.authData.dnsServer}/api/v1/resolve`,
    params: { domain: match[1] },
    headers: { Authorization: `Bearer ${bundle.authData.apiKey}` },
  });

  const endpoint = resolveResponse.data.endpoint;
  const path = match[2] || '/';

  // Step 2: Send message via JSON-RPC
  const response = await z.request({
    url: `${endpoint}${path}`,
    method: 'POST',
    body: {
      jsonrpc: '2.0',
      method: 'message',
      params: {
        message: bundle.inputData.message,
        context: bundle.inputData.context || undefined,
        taskId: bundle.inputData.taskId || undefined,
        priority: bundle.inputData.priority || 'normal',
      },
      id: Date.now().toString(),
    },
  });

  return {
    id: response.data.id || Date.now().toString(),
    agentUri: uri,
    response: response.data.result || response.data,
    success: !response.data.error,
    timestamp: new Date().toISOString(),
  };
};

module.exports = {
  key: 'sendMessage',
  noun: 'Agent Message',
  display: {
    label: 'Send Message to Agent',
    description: 'Send a message to an AI agent via agent:// protocol. The agent response is available for subsequent Zap steps.',
    important: true,
  },
  operation: {
    perform,
    inputFields: [
      {
        key: 'agentUri',
        label: 'Agent URI',
        type: 'string',
        required: true,
        helpText: 'The agent:// URI (e.g., `agent://assistant.agent`).',
      },
      {
        key: 'message',
        label: 'Message',
        type: 'text',
        required: true,
        helpText: 'The message to send to the agent.',
      },
      { key: 'context', label: 'Context', type: 'text', helpText: 'Additional context for the agent.' },
      { key: 'taskId', label: 'Task ID', type: 'string', helpText: 'Optional task identifier for tracking.' },
      {
        key: 'priority',
        label: 'Priority',
        type: 'string',
        choices: ['low', 'normal', 'high'],
        default: 'normal',
      },
    ],
    sample: {
      id: '1',
      agentUri: 'agent://assistant.agent',
      response: { message: 'Task completed successfully' },
      success: true,
      timestamp: '2026-01-01T00:00:00Z',
    },
  },
};
