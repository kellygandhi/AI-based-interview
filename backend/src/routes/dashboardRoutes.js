const express = require('express');
const { protect } = require('../middleware/auth');
const { getAnalytics } = require('../controllers/dashboardController');

const router = express.Router();

router.use(protect);
router.get('/analytics', getAnalytics);

module.exports = router;
