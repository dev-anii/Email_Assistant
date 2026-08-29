const express = require('express');
const { getDashboardAnalytics, getActivity } = require('../controllers/analyticsController');
const { requireAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(requireAuth);

router.get('/dashboard', getDashboardAnalytics);
router.get('/activity', getActivity);
router.get('/', getActivity);

module.exports = router;
