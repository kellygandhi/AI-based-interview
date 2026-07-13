const express = require('express');
const { protect } = require('../middleware/auth');
const {
  startInterview,
  submitAnswer,
  listInterviews,
  getInterview,
  deleteInterview,
} = require('../controllers/interviewController');

const router = express.Router();

router.use(protect);

router.post('/start', startInterview);
router.post('/:id/answer', submitAnswer);
router.get('/', listInterviews);
router.get('/:id', getInterview);
router.delete('/:id', deleteInterview);

module.exports = router;
