const mongoose = require('mongoose');

const evaluationSchema = new mongoose.Schema(
  {
    technicalScore: { type: Number, min: 0, max: 100, default: 0 },
    communicationScore: { type: Number, min: 0, max: 100, default: 0 },
    problemSolvingScore: { type: Number, min: 0, max: 100, default: 0 },
    confidenceScore: { type: Number, min: 0, max: 100, default: 0 },
    feedback: { type: String, default: '' },
    strengths: [{ type: String }],
    improvements: [{ type: String }],
  },
  { _id: false }
);

const questionSchema = new mongoose.Schema(
  {
    index: { type: Number, required: true },
    questionText: { type: String, required: true },
    type: {
      type: String,
      enum: ['technical', 'behavioral', 'situational', 'role-specific'],
      default: 'technical',
    },
    focusArea: { type: String, default: '' },
    answerText: { type: String, default: null },
    evaluation: { type: evaluationSchema, default: null },
    answeredAt: { type: Date, default: null },
  },
  { _id: false }
);

const overallScoresSchema = new mongoose.Schema(
  {
    technical: { type: Number, min: 0, max: 100, default: 0 },
    communication: { type: Number, min: 0, max: 100, default: 0 },
    problemSolving: { type: Number, min: 0, max: 100, default: 0 },
    confidence: { type: Number, min: 0, max: 100, default: 0 },
    overall: { type: Number, min: 0, max: 100, default: 0 },
  },
  { _id: false }
);

const interviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    resume: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resume',
      required: true,
    },
    jobRole: { type: String, required: true, trim: true },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      default: 'medium',
    },
    status: {
      type: String,
      enum: ['in-progress', 'completed', 'abandoned'],
      default: 'in-progress',
      index: true,
    },
    questions: [questionSchema],
    overallScores: { type: overallScoresSchema, default: () => ({}) },
    overallFeedback: { type: String, default: '' },
    strengths: [{ type: String }],
    improvements: [{ type: String }],
    startedAt: { type: Date, default: Date.now },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

interviewSchema.virtual('totalQuestions').get(function totalQuestions() {
  return this.questions.length;
});

interviewSchema.virtual('answeredCount').get(function answeredCount() {
  return this.questions.filter((q) => q.answerText !== null).length;
});

interviewSchema.set('toJSON', { virtuals: true });
interviewSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Interview', interviewSchema);
