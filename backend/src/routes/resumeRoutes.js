const express = require('express');
const { protect } = require('../middleware/auth');
const { uploadResume: uploadMiddleware } = require('../middleware/upload');
const {
  uploadResume,
  listResumes,
  getResume,
  deleteResume,
} = require('../controllers/resumeController');

const router = express.Router();

router.use(protect);

router.post('/upload', uploadMiddleware.single('resume'), uploadResume);
router.get('/', listResumes);
router.get('/:id', getResume);
router.delete('/:id', deleteResume);

module.exports = router;
