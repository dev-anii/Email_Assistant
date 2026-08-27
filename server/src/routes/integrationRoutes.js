const express = require('express');
const { getStatus, disconnect } = require('../controllers/integrationController');
const { requireAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(requireAuth);

router.get('/status', getStatus);
router.post('/disconnect', disconnect);

module.exports = router;
