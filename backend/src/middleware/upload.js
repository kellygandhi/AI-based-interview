const path = require('path');
const fs = require('fs');
const multer = require('multer');
const ApiError = require('../utils/ApiError');
const { maxResumeSizeMb } = require('../config/env');

const uploadDir = path.join(__dirname, '..', '..', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const unique = `${req.user?.id || 'anon'}-${Date.now()}-${Math.round(
      Math.random() * 1e6
    )}${ext}`;
    cb(null, unique);
  },
});

function fileFilter(_req, file, cb) {
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    return cb(new ApiError(400, 'Only PDF and DOCX resumes are supported.'));
  }
  return cb(null, true);
}

const uploadResume = multer({
  storage,
  fileFilter,
  limits: { fileSize: maxResumeSizeMb * 1024 * 1024 },
});

module.exports = { uploadResume, uploadDir };
