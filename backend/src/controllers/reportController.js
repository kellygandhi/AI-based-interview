const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const Interview = require('../models/Interview');
const { buildInterviewReportPdf } = require('../services/pdfService');

// GET /api/reports/:interviewId/pdf
const downloadInterviewReport = asyncHandler(async (req, res) => {
  const interview = await Interview.findOne({
    _id: req.params.interviewId,
    user: req.user.id,
  });

  if (!interview) throw new ApiError(404, 'Interview not found.');
  if (interview.status !== 'completed') {
    throw new ApiError(400, 'This interview has not been completed yet.');
  }

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="mockmate-report-${interview._id}.pdf"`
  );

  const doc = buildInterviewReportPdf({ user: req.user, interview });
  doc.pipe(res);
  doc.end();
});

module.exports = { downloadInterviewReport };
