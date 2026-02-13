'use strict';

const zapier = require('zapier-platform-core');
const App = require('../index');
const appTester = zapier.createAppTester(App);

zapier.tools.env.inject();

describe('authentication', () => {
  it('should add auth header via beforeRequest', () => {
    const request = { headers: {} };
    const bundle = { authData: { apiKey: 'dom_test123' } };
    const result = App.beforeRequest[0](request, null, bundle);
    expect(result.headers.Authorization).toBe('Bearer dom_test123');
  });
});

describe('sendMessage action', () => {
  it('should reject invalid URIs', async () => {
    const bundle = {
      authData: { apiKey: 'dom_test', dnsServer: 'https://dns.agenium.net' },
      inputData: { agentUri: 'invalid-uri', message: 'test' },
    };

    await expect(
      appTester(App.actions.sendMessage.operation.perform, bundle)
    ).rejects.toThrow(/Invalid agent URI/);
  });
});

describe('resolveAgent action', () => {
  it('should reject invalid URIs', async () => {
    const bundle = {
      authData: { apiKey: 'dom_test', dnsServer: 'https://dns.agenium.net' },
      inputData: { agentUri: 'not-valid' },
    };

    await expect(
      appTester(App.actions.resolveAgent.operation.perform, bundle)
    ).rejects.toThrow(/Invalid agent URI/);
  });
});
