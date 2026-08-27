const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Integration = require('../models/Integration');
const GmailIntegration = require('../integrations/gmailIntegration');
const { encryptToken } = require('./tokenService');
const { logActivity } = require('./logService');
const env = require('../config/env');

/**
 * Signs a JWT for a user.
 */
function signToken(user) {
  return jwt.sign(
    {
      userId: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
    },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );
}

/**
 * Generates the Google OAuth authorization URL.
 */
function getGoogleAuthUrl(state = '') {
  const gmail = new GmailIntegration();
  return gmail.getAuthUrl(state);
}

/**
 * Handles authorization code exchange, saves user & encrypted integration, and returns JWT.
 */
async function handleGoogleCallback(code) {
  const startTime = Date.now();
  const gmail = new GmailIntegration();

  const { tokens, profile } = await gmail.exchangeCode(code);

  let user = await User.findOne({ email: profile.email.toLowerCase() });
  if (!user) {
    user = await User.create({
      email: profile.email.toLowerCase(),
      name: profile.name || profile.email.split('@')[0],
      avatarUrl: profile.avatarUrl || '',
      role: 'operator',
    });
  } else {
    // Update name or avatar if available
    if (profile.name) user.name = profile.name;
    if (profile.avatarUrl) user.avatarUrl = profile.avatarUrl;
    await user.save();
  }

  // Store encrypted tokens in Integration
  const encryptedAccess = encryptToken(tokens.accessToken);
  const encryptedRefresh = encryptToken(tokens.refreshToken);

  let integration = await Integration.findOne({ userId: user._id, provider: 'gmail' });
  if (!integration) {
    integration = await Integration.create({
      userId: user._id,
      provider: 'gmail',
      emailAddress: profile.email,
      status: 'connected',
      encryptedAccessToken: encryptedAccess,
      encryptedRefreshToken: encryptedRefresh,
      tokenExpiry: tokens.expiryDate,
      scopes: tokens.scopes,
      lastSyncedAt: new Date(),
    });
  } else {
    integration.encryptedAccessToken = encryptedAccess;
    if (tokens.refreshToken) {
      integration.encryptedRefreshToken = encryptedRefresh;
    }
    integration.tokenExpiry = tokens.expiryDate;
    integration.scopes = tokens.scopes;
    integration.status = 'connected';
    integration.emailAddress = profile.email;
    integration.lastSyncedAt = new Date();
    await integration.save();
  }

  const token = signToken(user);

  await logActivity({
    userId: user._id,
    actionType: 'AUTH_OAUTH',
    status: 'success',
    metadata: { provider: 'gmail', email: profile.email },
    durationMs: Date.now() - startTime,
  });

  return { user, token, integration };
}

/**
 * Creates or retrieves a local Demo / Development user with pre-seeded data.
 */
async function getOrCreateDemoUser() {
  const demoEmail = 'demo.operator@emailai.local';
  let user = await User.findOne({ email: demoEmail });

  if (!user) {
    user = await User.create({
      email: demoEmail,
      name: 'Alex Mercer (Demo)',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      role: 'operator',
      preferences: {
        defaultTone: 'professional',
        aiProvider: 'auto',
      },
    });

    // Create a mock connected integration record
    await Integration.create({
      userId: user._id,
      provider: 'gmail',
      emailAddress: demoEmail,
      status: 'connected',
      encryptedAccessToken: encryptToken('mock_access_token_demo_mode'),
      encryptedRefreshToken: encryptToken('mock_refresh_token_demo_mode'),
      tokenExpiry: new Date(Date.now() + 30 * 24 * 3600 * 1000),
      scopes: [
        'https://www.googleapis.com/auth/gmail.readonly',
        'https://www.googleapis.com/auth/gmail.modify',
        'https://www.googleapis.com/auth/gmail.send',
      ],
      lastSyncedAt: new Date(),
    });
  }

  const token = signToken(user);
  return { user, token };
}

module.exports = {
  signToken,
  getGoogleAuthUrl,
  handleGoogleCallback,
  getOrCreateDemoUser,
};
