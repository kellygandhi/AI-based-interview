const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const Interview = require('../models/Interview');
const Resume = require('../models/Resume');
const {
  generateInterviewQuestions,
  evaluateAnswer,
  generateOverallFeedback,
} = require('../services/geminiService');
const { computeOverallScores } = require('../services/scoringService');

const ALLOWED_DIFFICULTIES = ['easy', 'medium', 'hard'];

// POST /api/interviews/start
const startInterview = asyncHandler(async (req, res) => {
  const {
    resumeId,
    jobRole,
    difficulty = 'medium',
    numberOfQuestions = 6,
  } = req.body;

  if (!resumeId || !jobRole) {
    throw new ApiError(400, 'resumeId and jobRole are required.');
  }
  if (!ALLOWED_DIFFICULTIES.includes(difficulty)) {
    throw new ApiError(400, `difficulty must be one of: ${ALLOWED_DIFFICULTIES.join(', ')}`);
  }
  const qCount = Math.min(Math.max(Number(numberOfQuestions) || 6, 3), 12);

  const resume = await Resume.findOne({ _id: resumeId, user: req.user.id });
  if (!resume) throw new ApiError(404, 'Resume not found.');

  const generated = await generateInterviewQuestions({
    resumeSummary: resume.experienceSummary,
    skills: resume.skills,
    jobRole,
    difficulty,
    numberOfQuestions: qCount,
  });

  if (!generated.length) {
    throw new ApiError(502, 'The AI did not return any interview questions. Please try again.');
  }

  const questions = generated.slice(0, qCount).map((q, i) => ({
    index: i,
    questionText: q.questionText,
    type: q.type || 'technical',
    focusArea: q.focusArea || '',
    answerText: null,
    evaluation: null,
    answeredAt: null,
  }));

  const interview = await Interview.create({
    user: req.user.id,
    resume: resume._id,
    jobRole,
    difficulty,
    status: 'in-progress',
    questions,
  });

  res.status(201).json({
    success: true,
    interview: {
      id: interview._id,
      jobRole: interview.jobRole,
      difficulty: interview.difficulty,
      status: interview.status,
      totalQuestions: interview.questions.length,
      currentQuestion: interview.questions[0],
    },
  });
});

// POST /api/interviews/:id/answer
const submitAnswer = asyncHandler(async (req, res) => {
  const { questionIndex, answerText } = req.body;

  if (questionIndex === undefined || !answerText || !answerText.trim()) {
    throw new ApiError(400, 'questionIndex and a non-empty answerText are required.');
  }

  const interview = await Interview.findOne({ _id: req.params.id, user: req.user.id });
  if (!interview) throw new ApiError(404, 'Interview not found.');
  if (interview.status !== 'in-progress') {
    throw new ApiError(400, 'This interview has already been completed.');
  }

  const question = interview.questions.find((q) => q.index === Number(questionIndex));
  if (!question) throw new ApiError(404, 'Question not found in this interview.');
  if (question.answerText) {
    throw new ApiError(400, 'This question has already been answered.');
  }

  const evaluation = await evaluateAnswer({
    jobRole: interview.jobRole,
    question,
    answer: answerText.trim(),
  });

  question.answerText = answerText.trim();
  question.answeredAt = new Date();
  question.evaluation = {
    technicalScore: evaluation.technicalScore || 0,
    communicationScore: evaluation.communicationScore || 0,
    problemSolvingScore: evaluation.problemSolvingScore || 0,
    confidenceScore: evaluation.confidenceScore || 0,
    feedback: evaluation.feedback || '',
    strengths: evaluation.strengths || [],
    improvements: evaluation.improvements || [],
  };

  const isLastQuestion = interview.questions.every((q) => q.answerText !== null);

  let finalSummary = null;
  if (isLastQuestion) {
    interview.overallScores = computeOverallScores(interview.questions);

    try {
      finalSummary = await generateOverallFeedback({
        jobRole: interview.jobRole,
        questions: interview.questions,
      });
    } catch (_err) {
      finalSummary = {
        overallFeedback:
          'Great job completing the interview! Review the per-question feedback below for detailed guidance.',
        strengths: [],
        improvements: [],
      };
    }

    interview.overallFeedback = finalSummary.overallFeedback || '';
    interview.strengths = finalSummary.strengths || [];
    interview.improvements = finalSummary.improvements || [];
    interview.status = 'completed';
    interview.completedAt = new Date();
  }

  await interview.save();

  const nextQuestion = interview.questions.find((q) => q.answerText === null) || null;

  res.json({
    success: true,
    evaluation: question.evaluation,
    isComplete: interview.status === 'completed',
    nextQuestion,
    overallScores: interview.status === 'completed' ? interview.overallScores : null,
  });
});

// GET /api/interviews
const listInterviews = asyncHandler(async (req, res) => {
  const interviews = await Interview.find({ user: req.user.id })
    .select('-questions.evaluation.feedback')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    interviews: interviews.map((i) => ({
      id: i._id,
      jobRole: i.jobRole,
      difficulty: i.difficulty,
      status: i.status,
      overallScores: i.overallScores,
      totalQuestions: i.questions.length,
      answeredCount: i.answeredCount,
      startedAt: i.startedAt,
      completedAt: i.completedAt,
    })),
  });
});

// GET /api/interviews/:id
const getInterview = asyncHandler(async (req, res) => {
  const interview = await Interview.findOne({ _id: req.params.id, user: req.user.id }).populate(
    'resume',
    'originalName'
  );
  if (!interview) throw new ApiError(404, 'Interview not found.');
  res.json({ success: true, interview });
});

// DELETE /api/interviews/:id
const deleteInterview = asyncHandler(async (req, res) => {
  const interview = await Interview.findOne({ _id: req.params.id, user: req.user.id });
  if (!interview) throw new ApiError(404, 'Interview not found.');
  await interview.deleteOne();
  res.json({ success: true, message: 'Interview deleted.' });
});

module.exports = {
  startInterview,
  submitAnswer,
  listInterviews,
  getInterview,
  deleteInterview,
};
