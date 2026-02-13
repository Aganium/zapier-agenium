'use strict';

const authentication = require('./src/authentication');
const newMessage = require('./src/triggers/newMessage');
const agentEvent = require('./src/triggers/agentEvent');
const sendMessage = require('./src/actions/sendMessage');
const resolveAgent = require('./src/actions/resolveAgent');
const registerAgent = require('./src/actions/registerAgent');
const findAgent = require('./src/searches/findAgent');
const agentStatus = require('./src/searches/agentStatus');

module.exports = {
  version: require('./package.json').version,
  platformVersion: require('zapier-platform-core').version,

  authentication,

  beforeRequest: [
    (request, z, bundle) => {
      if (bundle.authData.apiKey) {
        request.headers.Authorization = `Bearer ${bundle.authData.apiKey}`;
      }
      return request;
    },
  ],

  afterResponse: [
    (response, z, bundle) => {
      if (response.status === 401) {
        throw new z.errors.RefreshAuthError('API key is invalid or expired');
      }
      return response;
    },
  ],

  triggers: {
    [newMessage.key]: newMessage,
    [agentEvent.key]: agentEvent,
  },

  actions: {
    [sendMessage.key]: sendMessage,
    [resolveAgent.key]: resolveAgent,
    [registerAgent.key]: registerAgent,
  },

  searches: {
    [findAgent.key]: findAgent,
    [agentStatus.key]: agentStatus,
  },
};
