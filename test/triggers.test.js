'use strict';

const zapier = require('zapier-platform-core');
const App = require('../index');
const appTester = zapier.createAppTester(App);

zapier.tools.env.inject();

describe('newMessage trigger', () => {
  it('should parse webhook payload', async () => {
    const bundle = {
      cleanedRequest: {
        id: 'msg-1',
        event: 'message',
        from: 'agent://sender.agent',
        to: 'agent://receiver.agent',
        message: 'Hello from agent',
        timestamp: '2026-01-01T00:00:00Z',
        metadata: { taskId: 'abc' },
      },
    };

    const results = await appTester(App.triggers.newMessage.operation.perform, bundle);
    expect(results).toHaveLength(1);
    expect(results[0].event).toBe('message');
    expect(results[0].agentName).toBe('sender.agent');
    expect(results[0].messageText).toBe('Hello from agent');
  });
});

describe('agentEvent trigger', () => {
  it('should parse event payload', async () => {
    const bundle = {
      cleanedRequest: {
        id: 'evt-1',
        event: 'task.completed',
        agent: 'agent://worker.agent',
        data: { result: 'done' },
        timestamp: '2026-01-01T00:00:00Z',
      },
    };

    const results = await appTester(App.triggers.agentEvent.operation.perform, bundle);
    expect(results).toHaveLength(1);
    expect(results[0].event).toBe('task.completed');
  });
});
