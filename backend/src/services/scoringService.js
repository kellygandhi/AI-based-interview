function average(numbers) {
  if (!numbers.length) return 0;
  return Math.round(numbers.reduce((sum, n) => sum + n, 0) / numbers.length);
}

/**
 * Computes the four overall axis scores (and a combined "overall" score)
 * from the per-question evaluations of an interview.
 */
function computeOverallScores(questions) {
  const evaluated = questions.filter((q) => q.evaluation);

  const technical = average(evaluated.map((q) => q.evaluation.technicalScore));
  const communication = average(evaluated.map((q) => q.evaluation.communicationScore));
  const problemSolving = average(evaluated.map((q) => q.evaluation.problemSolvingScore));
  const confidence = average(evaluated.map((q) => q.evaluation.confidenceScore));
  const overall = average([technical, communication, problemSolving, confidence]);

  return { technical, communication, problemSolving, confidence, overall };
}

/**
 * Buckets a 0-100 score into a qualitative band, used for UI color coding.
 */
function scoreBand(score) {
  if (score >= 80) return 'excellent';
  if (score >= 65) return 'good';
  if (score >= 45) return 'fair';
  return 'needs-work';
}

module.exports = { computeOverallScores, scoreBand, average };
