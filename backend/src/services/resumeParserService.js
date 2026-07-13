const fs = require('fs');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const ApiError = require('../utils/ApiError');

/**
 * Extracts plain text from an uploaded resume file on disk.
 * Supports PDF and DOCX. Throws ApiError if the file is empty/unreadable.
 */
async function extractTextFromFile(filePath, mimeType) {
  const buffer = fs.readFileSync(filePath);

  let text = '';
  if (mimeType === 'application/pdf') {
    const parsed = await pdfParse(buffer);
    text = parsed.text;
  } else if (
    mimeType ===
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    const parsed = await mammoth.extractRawText({ buffer });
    text = parsed.value;
  } else {
    throw new ApiError(400, 'Unsupported resume file type.');
  }

  const cleaned = text.replace(/\s+/g, ' ').trim();

  if (cleaned.length < 50) {
    throw new ApiError(
      422,
      'Could not extract readable text from this resume. Try a different file (avoid scanned/image-only PDFs).'
    );
  }

  return cleaned;
}

module.exports = { extractTextFromFile };
