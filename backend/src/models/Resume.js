const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    originalName: { type: String, required: true },
    storedFileName: { type: String, required: true },
    filePath: { type: String, required: true },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, required: true },

    // Raw extracted text used as grounding context for Gemini prompts
    rawText: { type: String, required: true },

    // AI-derived structured snapshot of the resume
    skills: [{ type: String, trim: true }],
    experienceSummary: { type: String, default: '' },
    estimatedYearsExperience: { type: Number, default: 0 },
    suggestedRoles: [{ type: String, trim: true }],

    parseStatus: {
      type: String,
      enum: ['pending', 'parsed', 'failed'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

resumeSchema.methods.toSummary = function toSummary() {
  return {
    id: this._id,
    originalName: this.originalName,
    skills: this.skills,
    experienceSummary: this.experienceSummary,
    estimatedYearsExperience: this.estimatedYearsExperience,
    suggestedRoles: this.suggestedRoles,
    parseStatus: this.parseStatus,
    createdAt: this.createdAt,
  };
};

module.exports = mongoose.model('Resume', resumeSchema);
