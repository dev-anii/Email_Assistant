const { getGoogleAuthUrl, handleGoogleCallback, getOrCreateDemoUser } = require('../services/authService');
const Integration = require('../models/Integration');
const User = require('../models/User');
const { logActivity } = require('../services/logService');
const { seedDemoEmails } = require('../services/emailService');
const env = require('../config/env');

/**
 * Initiates Google OAuth flow.
 */
async function startGoogleAuth(req, res, next) {
  try {
    if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'GOOGLE_CONFIG_MISSING',
          message: 'Google OAuth Client ID & Secret are not configured in server/.env. You can also use Demo Login to test immediately.',
        },
      });
    }

    const url = getGoogleAuthUrl(req.query.state || '');
    return res.json({ success: true, data: { url } });
  } catch (error) {
    next(error);
  }
}

/**
 * Handles Google OAuth callback code.
 */
async function googleCallback(req, res, next) {
  try {
    const { code, error } = req.query;

    if (error) {
      return res.redirect(`${env.CLIENT_URL}/login?error=${encodeURIComponent(error)}`);
    }

    if (!code) {
      return res.redirect(`${env.CLIENT_URL}/login?error=missing_code`);
    }

    const { user, token } = await handleGoogleCallback(code);

    // Set HTTP-only Cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 3600 * 1000,
    });

    // Redirect to frontend inbox
    return res.redirect(`${env.CLIENT_URL}/inbox?auth=success&token=${token}`);
  } catch (error) {
    console.error('[AuthController] Google Callback Error:', error);
    return res.redirect(`${env.CLIENT_URL}/login?error=${encodeURIComponent(error.message)}`);
  }
}

/**
 * Instant Demo Login for testing and evaluation.
 */
async function loginDemo(req, res, next) {
  try {
    const { user, token } = await getOrCreateDemoUser();
    
    // Seed initial demo data for this user
    await seedDemoEmails(user._id);

    res.cookie('token', token, {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 3600 * 1000,
    });

    return res.json({
      success: true,
      data: {
        user,
        token,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Returns current authenticated user and integrations status.
 */
async function getMe(req, res, next) {
  try {
    const user = req.user;
    const integration = await Integration.findOne({ userId: user._id, provider: 'gmail' })
      .select('-encryptedAccessToken -encryptedRefreshToken')
      .lean();

    return res.json({
      success: true,
      data: {
        user,
        integration: integration || { provider: 'gmail', status: 'disconnected' },
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Updates user preferences (tone, AI provider).
 */
async function updatePreferences(req, res, next) {
  try {
    const { defaultTone, aiProvider } = req.body;
    const user = await User.findById(req.userId);
    
    if (!user.preferences) user.preferences = {};
    if (defaultTone) user.preferences.defaultTone = defaultTone;
    if (aiProvider) user.preferences.aiProvider = aiProvider;

    await user.save();

    return res.json({
      success: true,
      data: { user },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Logs out user by clearing cookie.
 */
async function logout(req, res, next) {
  try {
    if (req.userId) {
      await logActivity({
        userId: req.userId,
        actionType: 'AUTH_LOGOUT',
        status: 'success',
      });
    }

    res.clearCookie('token');
    return res.json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  startGoogleAuth,
  googleCallback,
  loginDemo,
  getMe,
  updatePreferences,
  logout,
};
