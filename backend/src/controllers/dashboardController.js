const asyncHandler = require('../utils/asyncHandler');
const Interview = require('../models/Interview');
const { average } = require('../services/scoringService');

// GET /api/dashboard/analytics
const getAnalytics = asyncHandler(async (req, res) => {
  const completed = await Interview.find({
    user: req.user.id,
    status: 'completed',
  }).sort({ completedAt: 1 });

  const totalInterviews = completed.length;

  const overallAverage = average(completed.map((i) => i.overallScores.overall));
  const technicalAverage = average(completed.map((i) => i.overallScores.technical));
  const communicationAverage = average(completed.map((i) => i.overallScores.communication));
  const problemSolvingAverage = average(completed.map((i) => i.overallScores.problemSolving));
  const confidenceAverage = average(completed.map((i) => i.overallScores.confidence));

  const trend = completed.map((i) => ({
    date: i.completedAt,
    jobRole: i.jobRole,
    technical: i.overallScores.technical,
    communication: i.overallScores.communication,
    problemSolving: i.overallScores.problemSolving,
    confidence: i.overallScores.confidence,
    overall: i.overallScores.overall,
  }));

  const axisAverages = {
    technical: technicalAverage,
    communication: communicationAverage,
    problemSolving: problemSolvingAverage,
    confidence: confidenceAverage,
  };
  const strongestArea = Object.entries(axisAverages).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
  const weakestArea = Object.entries(axisAverages).sort((a, b) => a[1] - b[1])[0]?.[0] || null;

  const roleCounts = {};
  completed.forEach((i) => {
    roleCounts[i.jobRole] = (roleCounts[i.jobRole] || 0) + 1;
  });
  const roleDistribution = Object.entries(roleCounts).map(([role, count]) => ({
    role,
    count,
  }));

  const inProgressCount = await Interview.countDocuments({
    user: req.user.id,
    status: 'in-progress',
  });

  res.json({
    success: true,
    analytics: {
      totalInterviews,
      inProgressCount,
      overallAverage,
      axisAverages,
      strongestArea,
      weakestArea,
      trend,
      roleDistribution,
      lastInterviewAt: completed.length ? completed[completed.length - 1].completedAt : null,
    },
  });
});

module.exports = { getAnalytics };
