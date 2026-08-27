/**
 * Base Integration Abstract Class
 * Defines the contract required for all email provider integrations.
 */
class BaseIntegration {
  constructor(userId) {
    this.userId = userId;
  }

  async getAuthUrl() {
    throw new Error('getAuthUrl() must be implemented');
  }

  async exchangeCode(code) {
    throw new Error('exchangeCode() must be implemented');
  }

  async fetchThreads(options = {}) {
    throw new Error('fetchThreads() must be implemented');
  }

  async fetchMessage(messageId) {
    throw new Error('fetchMessage() must be implemented');
  }

  async sendEmail(emailPayload) {
    throw new Error('sendEmail() must be implemented');
  }

  async updateLabels(messageId, labelUpdates) {
    throw new Error('updateLabels() must be implemented');
  }

  async trashMessage(messageId) {
    throw new Error('trashMessage() must be implemented');
  }

  async untrashMessage(messageId) {
    throw new Error('untrashMessage() must be implemented');
  }
}

module.exports = BaseIntegration;
