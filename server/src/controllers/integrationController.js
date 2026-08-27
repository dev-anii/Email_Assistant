const Integration = require('../models/Integration');
const { logActivity } = require('../services/logService');

/**
 * GET /api/integrations/status
 */
async function getStatus(req, res, next) {
  try {
    const integration = await Integration.findOne({ userId: req.userId, provider: 'gmail' })
      .select('-encryptedAccessToken -encryptedRefreshToken')
      .lean();

    if (!integration) {
      return res.json({
        success: true,
        data: {
          provider: 'gmail',
          status: 'disconnected',
          scopes: [],
          lastSyncedAt: null,
          isConfigured: false,
        },
      });
    }

    const isExpired = integration.tokenExpiry ? new Date(integration.tokenExpiry).getTime() <= Date.now() : false;

    return res.json({
      success: true,
      data: {
        ...integration,
        status: isExpired ? 'expired' : integration.status,
        isConfigured: true,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/integrations/disconnect
 */
async function disconnect(req, res, next) {
  try {
    await Integration.findOneAndUpdate(
      { userId: req.userId, provider: 'gmail' },
      {
        $set: {
          status: 'disconnected',
          encryptedAccessToken: '',
          encryptedRefreshToken: '',
        },
      }
    );

    await logActivity({
      userId: req.userId,
      actionType: 'INTEGRATION_UPDATE',
      status: 'warning',
      metadata: { provider: 'gmail', action: 'disconnected' },
    });

    return res.json({
      success: true,
      message: 'Gmail integration disconnected successfully',
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getStatus,
  disconnect,
};
