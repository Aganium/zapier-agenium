'use strict';

const test = async (z, bundle) => {
  const response = await z.request({
    url: `${bundle.authData.dnsServer}/api/v1/health`,
    headers: { Authorization: `Bearer ${bundle.authData.apiKey}` },
  });
  if (response.status !== 200) {
    throw new z.errors.Error('Invalid API key', 'AuthenticationError', response.status);
  }
  return response.data;
};

module.exports = {
  type: 'custom',
  test,
  fields: [
    {
      key: 'apiKey',
      label: 'API Key',
      type: 'string',
      required: true,
      helpText: 'Your Agenium domain API key (starts with `dom_`). Get one at [agenium.net](https://agenium.net).',
    },
    {
      key: 'dnsServer',
      label: 'DNS Server URL',
      type: 'string',
      required: true,
      default: 'https://dns.agenium.net',
      helpText: 'The Agenium DNS server endpoint.',
    },
  ],
  connectionLabel: (z, bundle) => `Agenium (${bundle.authData.apiKey.substring(0, 8)}...)`,
};
