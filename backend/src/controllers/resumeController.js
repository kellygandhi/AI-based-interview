const fs = require('fs');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const Resume = require('../models/Resume');
const { extractTextFromFile } = require('../services/resumeParserService');
const { analyzeResume } = require('../services/geminiService');

// POST /api/resumes/upload
const uploadResume = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'No resume file was uploaded.');
  }

  const { path: filePath, originalname, filename, mimetype, size } = req.file;

  let rawText;
  try {
    rawText = await extractTextFromFile(filePath, mimetype);
  } catch (err) {
    fs.unlink(filePath, () => {});
    throw err;
  }

  // Create the record first so the user always has the file on record,
  // even if the AI analysis step below fails.
  const resume = await Resume.create({
    user: req.user.id,
    originalName: originalname,
    storedFileName: filename,
    filePath,
    mimeType: mimetype,
    sizeBytes: size,
    rawText,
    parseStatus: 'pending',
  });

  try {
    const analysis = await analyzeResume(rawText);
    resume.skills = analysis.skills || [];
    resume.experienceSummary = analysis.experienceSummary || '';
    resume.estimatedYearsExperience = analysis.estimatedYearsExperience || 0;
    resume.suggestedRoles = analysis.suggestedRoles || [];
    resume.parseStatus = 'parsed';
    await resume.save();
  } catch (err) {
    resume.parseStatus = 'failed';
    await resume.save();
    // Don't fail the whole request - the resume is saved, just without
    // AI-extracted highlights. The user can still pick it for an interview.
  }

  res.status(201).json({ success: true, resume: resume.toSummary() });
});

// GET /api/resumes
const listResumes = asyncHandler(async (req, res) => {
  const resumes = await Resume.find({ user: req.user.id }).sort({ createdAt: -1 });
  res.json({ success: true, resumes: resumes.map((r) => r.toSummary()) });
});

// GET /api/resumes/:id
const getResume = asyncHandler(async (req, res) => {
  const resume = await Resume.findOne({ _id: req.params.id, user: req.user.id });
  if (!resume) throw new ApiError(404, 'Resume not found.');
  res.json({ success: true, resume: resume.toSummary() });
});

// DELETE /api/resumes/:id
const deleteResume = asyncHandler(async (req, res) => {
  const resume = await Resume.findOne({ _id: req.params.id, user: req.user.id });
  if (!resume) throw new ApiError(404, 'Resume not found.');

  fs.unlink(resume.filePath, () => {});
  await resume.deleteOne();

  res.json({ success: true, message: 'Resume deleted.' });
});

module.exports = { uploadResume, listResumes, getResume, deleteResume };
