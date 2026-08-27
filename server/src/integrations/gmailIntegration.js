const { google } = require('googleapis');
const BaseIntegration = require('./baseIntegration');
const Integration = require('../models/Integration');
const { encryptToken, decryptToken } = require('../services/tokenService');
const env = require('../config/env');

const GMAIL_SCOPES = [
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/gmail.modify',
  'https://www.googleapis.com/auth/gmail.send',
  'https://www.googleapis.com/auth/userinfo.email',
  'https://www.googleapis.com/auth/userinfo.profile',
];

class GmailIntegration extends BaseIntegration {
  constructor(userId = null) {
    super(userId);
    this.oauth2Client = new google.auth.OAuth2(
      env.GOOGLE_CLIENT_ID,
      env.GOOGLE_CLIENT_SECRET,
      env.GOOGLE_REDIRECT_URI
    );
  }

  /**
   * Generates the Google OAuth 2.0 consent URL.
   */
  getAuthUrl(state = '') {
    return this.oauth2Client.generateAuthUrl({
      access_type: 'offline',
      prompt: 'consent',
      scope: GMAIL_SCOPES,
      state: state || (this.userId ? this.userId.toString() : ''),
      include_granted_scopes: true,
    });
  }

  /**
   * Exchanges an authorization code for tokens and returns user profile & credentials.
   */
  async exchangeCode(code) {
    const { tokens } = await this.oauth2Client.getToken(code);
    this.oauth2Client.setCredentials(tokens);

    const oauth2 = google.oauth2({ version: 'v2', auth: this.oauth2Client });
    const { data: profile } = await oauth2.userinfo.get();

    return {
      tokens: {
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token,
        expiryDate: tokens.expiry_date ? new Date(tokens.expiry_date) : new Date(Date.now() + 3600 * 1000),
        scopes: tokens.scope ? tokens.scope.split(' ') : GMAIL_SCOPES,
      },
      profile: {
        id: profile.id,
        email: profile.email,
        name: profile.name,
        avatarUrl: profile.picture,
      },
    };
  }

  /**
   * Loads the user's encrypted tokens from the database, refreshes if expired, and configures the OAuth client.
   */
  async getAuthenticatedClient() {
    if (!this.userId) {
      throw new Error('User ID is required to obtain authenticated Gmail client');
    }

    const integration = await Integration.findOne({ userId: this.userId, provider: 'gmail' });
    if (!integration || !integration.encryptedAccessToken) {
      const err = new Error('No Gmail integration found for this user');
      err.code = 'INTEGRATION_NOT_FOUND';
      throw err;
    }

    const accessToken = decryptToken(integration.encryptedAccessToken);
    const refreshToken = decryptToken(integration.encryptedRefreshToken);

    this.oauth2Client.setCredentials({
      access_token: accessToken,
      refresh_token: refreshToken,
      expiry_date: integration.tokenExpiry ? new Date(integration.tokenExpiry).getTime() : undefined,
    });

    // Check if token is expired or expiring within 2 minutes
    const isExpired = integration.tokenExpiry && new Date(integration.tokenExpiry).getTime() <= Date.now() + 120000;

    if (isExpired && refreshToken) {
      try {
        console.log(`[GmailIntegration] Refreshing expired token for user ${this.userId}`);
        const { credentials } = await this.oauth2Client.refreshAccessToken();
        
        integration.encryptedAccessToken = encryptToken(credentials.access_token);
        if (credentials.refresh_token) {
          integration.encryptedRefreshToken = encryptToken(credentials.refresh_token);
        }
        if (credentials.expiry_date) {
          integration.tokenExpiry = new Date(credentials.expiry_date);
        }
        integration.status = 'connected';
        await integration.save();
        
        this.oauth2Client.setCredentials(credentials);
      } catch (refreshErr) {
        console.error(`[GmailIntegration] Token refresh failed for user ${this.userId}:`, refreshErr.message);
        integration.status = 'expired';
        await integration.save();
        const err = new Error('Google OAuth token expired. Please re-authenticate.');
        err.code = 'AUTH_EXPIRED';
        throw err;
      }
    }

    return google.gmail({ version: 'v1', auth: this.oauth2Client });
  }

  /**
   * Fetches thread list from Gmail API with optional query.
   */
  async fetchThreads({ maxResults = 25, q = '', pageToken } = {}) {
    const gmail = await this.getAuthenticatedClient();
    const res = await gmail.users.threads.list({
      userId: 'me',
      maxResults,
      q,
      pageToken,
    });
    return res.data;
  }

  /**
   * Fetches a full thread with all its messages.
   */
  async fetchThreadDetails(threadId) {
    const gmail = await this.getAuthenticatedClient();
    const res = await gmail.users.threads.get({
      userId: 'me',
      id: threadId,
      format: 'full',
    });
    return res.data;
  }

  /**
   * Fetches a single message with full body and headers.
   */
  async fetchMessage(messageId) {
    const gmail = await this.getAuthenticatedClient();
    const res = await gmail.users.messages.get({
      userId: 'me',
      id: messageId,
      format: 'full',
    });
    return this.parseGmailMessage(res.data);
  }

  /**
   * Parses raw Gmail message object into clean structured email cache data.
   */
  parseGmailMessage(rawMessage) {
    const payload = rawMessage.payload || {};
    const headers = payload.headers || [];

    const getHeader = (name) => {
      const h = headers.find((item) => item.name.toLowerCase() === name.toLowerCase());
      return h ? h.value : '';
    };

    const parseAddressList = (headerValue) => {
      if (!headerValue) return [];
      return headerValue.split(',').map((part) => {
        const match = part.trim().match(/^(.*?)\s*<(.+?)>$/);
        if (match) {
          return { name: match[1].replace(/["']/g, '').trim(), address: match[2].trim() };
        }
        return { name: '', address: part.trim() };
      }).filter(a => a.address);
    };

    const parseSingleAddress = (headerValue) => {
      const list = parseAddressList(headerValue);
      return list.length > 0 ? list[0] : { name: '', address: headerValue || '' };
    };

    let bodyHtml = '';
    let bodyText = '';

    const decodeBase64 = (data) => {
      if (!data) return '';
      const buff = Buffer.from(data.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
      return buff.toString('utf8');
    };

    const extractBody = (part) => {
      if (!part) return;
      if (part.mimeType === 'text/html' && part.body?.data) {
        bodyHtml += decodeBase64(part.body.data);
      } else if (part.mimeType === 'text/plain' && part.body?.data) {
        bodyText += decodeBase64(part.body.data);
      }

      if (part.parts && Array.isArray(part.parts)) {
        part.parts.forEach(extractBody);
      }
    };

    if (payload.body?.data) {
      if (payload.mimeType === 'text/html') {
        bodyHtml = decodeBase64(payload.body.data);
      } else {
        bodyText = decodeBase64(payload.body.data);
      }
    }

    if (payload.parts) {
      payload.parts.forEach(extractBody);
    }

    const labelIds = rawMessage.labelIds || [];
    const internalDate = rawMessage.internalDate ? new Date(parseInt(rawMessage.internalDate, 10)) : new Date();

    return {
      messageId: rawMessage.id,
      threadId: rawMessage.threadId,
      from: parseSingleAddress(getHeader('From')),
      to: parseAddressList(getHeader('To')),
      cc: parseAddressList(getHeader('Cc')),
      bcc: parseAddressList(getHeader('Bcc')),
      subject: getHeader('Subject') || '(No Subject)',
      snippet: rawMessage.snippet || '',
      bodyHtml: bodyHtml || `<p>${bodyText.replace(/\n/g, '<br/>')}</p>`,
      bodyText: bodyText || bodyHtml.replace(/<[^>]*>?/gm, ''),
      labels: labelIds,
      isRead: !labelIds.includes('UNREAD'),
      isStarred: labelIds.includes('STARRED'),
      isTrash: labelIds.includes('TRASH'),
      isArchived: !labelIds.includes('INBOX') && !labelIds.includes('TRASH'),
      internalDate,
    };
  }

  /**
   * Composes and sends a new email or threaded reply via Gmail REST API.
   */
  async sendEmail({ to, cc, bcc, subject, bodyHtml, bodyText, threadId, inReplyTo, references }) {
    const gmail = await this.getAuthenticatedClient();

    const formattedTo = Array.isArray(to) ? to.join(', ') : to;
    const formattedCc = Array.isArray(cc) ? cc.join(', ') : cc;
    const formattedBcc = Array.isArray(bcc) ? bcc.join(', ') : bcc;

    const boundary = `====_NextPart_${Date.now()}_====`;
    const messageParts = [
      `To: ${formattedTo}`,
      formattedCc ? `Cc: ${formattedCc}` : null,
      formattedBcc ? `Bcc: ${formattedBcc}` : null,
      `Subject: =?UTF-8?B?${Buffer.from(subject || '').toString('base64')}?=`,
      'MIME-Version: 1.0',
      inReplyTo ? `In-Reply-To: ${inReplyTo}` : null,
      references ? `References: ${references}` : null,
      `Content-Type: multipart/alternative; boundary="${boundary}"`,
      '',
      `--${boundary}`,
      'Content-Type: text/plain; charset=UTF-8',
      'Content-Transfer-Encoding: 7bit',
      '',
      bodyText || (bodyHtml ? bodyHtml.replace(/<[^>]*>?/gm, '') : ''),
      '',
      `--${boundary}`,
      'Content-Type: text/html; charset=UTF-8',
      'Content-Transfer-Encoding: 7bit',
      '',
      bodyHtml || `<p>${(bodyText || '').replace(/\n/g, '<br/>')}</p>`,
      '',
      `--${boundary}--`,
    ].filter((line) => line !== null).join('\r\n');

    const encodedMessage = Buffer.from(messageParts)
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');

    const requestBody = {
      raw: encodedMessage,
    };

    if (threadId) {
      requestBody.threadId = threadId;
    }

    const res = await gmail.users.messages.send({
      userId: 'me',
      requestBody,
    });

    return res.data;
  }

  /**
   * Modifies message labels (add/remove).
   */
  async updateLabels(messageId, { addLabelIds = [], removeLabelIds = [] }) {
    const gmail = await this.getAuthenticatedClient();
    const res = await gmail.users.messages.modify({
      userId: 'me',
      id: messageId,
      requestBody: {
        addLabelIds,
        removeLabelIds,
      },
    });
    return res.data;
  }

  /**
   * Moves a message to Trash.
   */
  async trashMessage(messageId) {
    const gmail = await this.getAuthenticatedClient();
    const res = await gmail.users.messages.trash({
      userId: 'me',
      id: messageId,
    });
    return res.data;
  }

  /**
   * Untrashes a message.
   */
  async untrashMessage(messageId) {
    const gmail = await this.getAuthenticatedClient();
    const res = await gmail.users.messages.untrash({
      userId: 'me',
      id: messageId,
    });
    return res.data;
  }
}

module.exports = GmailIntegration;
