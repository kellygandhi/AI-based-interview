const PDFDocument = require('pdfkit');

// Mirrors the frontend's axis color tokens so the PDF report visually
// matches the in-app dashboard / result page.
const AXIS_COLORS = {
  technical: '#2F8FAE',
  communication: '#E8A33D',
  problemSolving: '#6E62C9',
  confidence: '#D9685A',
};
const INK = '#11141B';
const MUTED = '#5C6370';
const LINE = '#D9DCE2';

function drawScoreBar(doc, { label, value, color, x, y, width }) {
  const barHeight = 10;
  doc
    .font('Helvetica')
    .fontSize(10)
    .fillColor(INK)
    .text(label, x, y);
  doc
    .fontSize(10)
    .fillColor(MUTED)
    .text(`${value}/100`, x + width - 40, y, { width: 40, align: 'right' });

  const trackY = y + 14;
  doc.roundedRect(x, trackY, width, barHeight, 5).fill(LINE);
  doc.roundedRect(x, trackY, Math.max(6, (width * value) / 100), barHeight, 5).fill(color);
}

/**
 * Streams a PDF interview report directly to the given writable response.
 * Returns the PDFDocument so the caller can `doc.end()` after piping.
 */
function buildInterviewReportPdf({ user, interview }) {
  const doc = new PDFDocument({ margin: 50, size: 'A4' });
  const contentWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;
  const { overallScores } = interview;

  // Header
  doc
    .font('Helvetica-Bold')
    .fontSize(20)
    .fillColor(INK)
    .text('MockMate AI - Interview Report', { align: 'left' });
  doc
    .font('Helvetica')
    .fontSize(11)
    .fillColor(MUTED)
    .text(`Candidate: ${user.name} (${user.email})`)
    .text(`Target role: ${interview.jobRole}  |  Difficulty: ${interview.difficulty}`)
    .text(
      `Date: ${new Date(interview.completedAt || interview.startedAt).toLocaleString()}`
    );

  doc.moveDown(1);
  doc.moveTo(doc.x, doc.y).lineTo(doc.page.width - doc.page.margins.right, doc.y).strokeColor(LINE).stroke();
  doc.moveDown(1);

  // Overall score
  doc
    .font('Helvetica-Bold')
    .fontSize(14)
    .fillColor(INK)
    .text(`Overall Readiness Score: ${overallScores.overall}/100`);
  doc.moveDown(0.5);

  const barX = doc.x;
  let barY = doc.y;
  const barWidth = contentWidth;
  const barGap = 36;

  drawScoreBar(doc, {
    label: 'Technical',
    value: overallScores.technical,
    color: AXIS_COLORS.technical,
    x: barX,
    y: barY,
    width: barWidth,
  });
  barY += barGap;
  drawScoreBar(doc, {
    label: 'Communication',
    value: overallScores.communication,
    color: AXIS_COLORS.communication,
    x: barX,
    y: barY,
    width: barWidth,
  });
  barY += barGap;
  drawScoreBar(doc, {
    label: 'Problem Solving',
    value: overallScores.problemSolving,
    color: AXIS_COLORS.problemSolving,
    x: barX,
    y: barY,
    width: barWidth,
  });
  barY += barGap;
  drawScoreBar(doc, {
    label: 'Confidence',
    value: overallScores.confidence,
    color: AXIS_COLORS.confidence,
    x: barX,
    y: barY,
    width: barWidth,
  });

  doc.y = barY + 30;

  // Overall feedback
  doc.font('Helvetica-Bold').fontSize(13).fillColor(INK).text('Overall Feedback');
  doc.font('Helvetica').fontSize(10.5).fillColor(MUTED).text(interview.overallFeedback || '-', {
    width: contentWidth,
  });
  doc.moveDown(0.8);

  const renderList = (title, items) => {
    doc.font('Helvetica-Bold').fontSize(12).fillColor(INK).text(title);
    if (!items || items.length === 0) {
      doc.font('Helvetica').fontSize(10.5).fillColor(MUTED).text('None noted.');
    } else {
      items.forEach((item) => {
        doc.font('Helvetica').fontSize(10.5).fillColor(MUTED).text(`-  ${item}`, {
          width: contentWidth,
        });
      });
    }
    doc.moveDown(0.6);
  };

  renderList('Key Strengths', interview.strengths);
  renderList('Areas To Improve', interview.improvements);

  doc.addPage();
  doc.font('Helvetica-Bold').fontSize(15).fillColor(INK).text('Question-by-Question Breakdown');
  doc.moveDown(0.5);

  interview.questions.forEach((q, i) => {
    if (doc.y > doc.page.height - 160) doc.addPage();

    doc
      .font('Helvetica-Bold')
      .fontSize(11)
      .fillColor(INK)
      .text(`Q${i + 1}. [${q.type}] ${q.questionText}`, { width: contentWidth });

    doc
      .font('Helvetica-Oblique')
      .fontSize(10)
      .fillColor(MUTED)
      .text(`Answer: ${q.answerText || '(skipped)'}`, { width: contentWidth });

    if (q.evaluation) {
      doc
        .font('Helvetica')
        .fontSize(10)
        .fillColor(INK)
        .text(
          `Scores  -  Technical: ${q.evaluation.technicalScore}, Communication: ${q.evaluation.communicationScore}, Problem Solving: ${q.evaluation.problemSolvingScore}, Confidence: ${q.evaluation.confidenceScore}`,
          { width: contentWidth }
        );
      doc
        .font('Helvetica')
        .fontSize(10)
        .fillColor(MUTED)
        .text(`Feedback: ${q.evaluation.feedback}`, { width: contentWidth });
    }
    doc.moveDown(0.9);
  });

  return doc;
}

module.exports = { buildInterviewReportPdf };
