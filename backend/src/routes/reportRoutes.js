const express = require('express');
const { protect } = require('../middleware/auth');
const { downloadInterviewReport } = require('../controllers/reportController');

const router = express.Router();

router.use(protect);
router.get('/:interviewId/pdf', downloadInterviewReport);

module.exports = router;
