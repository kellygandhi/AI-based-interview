const ApiError = require('../utils/ApiError');
const extractJson = require('../utils/extractJson');
const { gemini } = require('../config/env');

const ENDPOINT = (model) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

function pickRandom(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function normalizeText(text = '') {
  return text.toLowerCase().replace(/[^a-z0-9 ]/g, ' ');
}

function buildFallbackQuestions({ resumeSummary, skills, jobRole, difficulty, numberOfQuestions }) {
  const baseRole = jobRole || 'this role';
  const focusOptions = [
    'Technical fundamentals',
    'Problem solving',
    'Communication',
    'Role fit',
    'Team collaboration',
  ];
  const templates = [
    {
      type: 'technical',
      questionText: `Describe a common challenge someone in ${baseRole} faces and how you would solve it.`,
    },
    {
      type: 'behavioral',
      questionText: `Tell me about a time you had to work through a difficult problem with a team. What did you do?`,
    },
    {
      type: 'situational',
      questionText: `Imagine the product is behind schedule. How would you reprioritize work and keep stakeholders aligned?`,
    },
    {
      type: 'role-specific',
      questionText: `What are the most important skills for success in ${baseRole}, and how have you demonstrated them?`,
    },
    {
      type: 'technical',
      questionText: `Explain how you would approach learning a new technology or tool that is critical for ${baseRole}.`,
    },
    {
      type: 'behavioral',
      questionText: `Describe a time you received feedback and how you used it to improve your work.`,
    },
  ];

  const results = [];
  for (let i = 0; i < numberOfQuestions; i += 1) {
    const template = templates[i % templates.length];
    results.push({
      questionText: template.questionText,
      type: template.type,
      focusArea: pickRandom(focusOptions),
    });
  }

  return results;
}

function buildFallbackEvaluation({ question, answer }) {
  const text = normalizeText(answer || '');
  const length = text.trim().split(/\s+/).filter(Boolean).length;
  const hasStructure = /first|then|finally|because|so|therefore/.test(text);
  const hasExamples = /for example|for instance|in one case|such as/.test(text);
  const confidenceWords = /confident|sure|definitely|certain|clear/.test(text);
  const technicalKeywords = normalizeText(question.questionText).split(/\s+/).filter((word) => word.length > 3);
  let technicalMatch = 0;
  technicalKeywords.forEach((keyword) => {
    if (text.includes(keyword)) technicalMatch += 1;
  });

  const baseScore = Math.min(100, Math.max(20, Math.round((length / 100) * 70 + (hasStructure ? 10 : 0))));
  const technicalScore = Math.min(100, baseScore + Math.min(20, technicalMatch * 5));
  const communicationScore = Math.min(100, baseScore + (hasStructure ? 15 : 0));
  const problemSolvingScore = Math.min(100, baseScore + (hasExamples ? 15 : 0));
  const confidenceScore = Math.min(100, Math.max(30, Math.round((length / 100) * 50 + (confidenceWords ? 25 : 0))));

  const strengths = [];
  const improvements = [];

  if (technicalScore > 70) strengths.push('Relevant technical detail');
  if (communicationScore > 70) strengths.push('Clear explanation');
  if (problemSolvingScore > 70) strengths.push('Good structured reasoning');
  if (confidenceScore > 70) strengths.push('Confident tone');

  if (technicalScore < 50) improvements.push('Add more role-specific detail');
  if (communicationScore < 50) improvements.push('Organize your answer more clearly');
  if (problemSolvingScore < 50) improvements.push('Explain your thought process step by step');
  if (confidenceScore < 50) improvements.push('Use more decisive language');

  if (!strengths.length) strengths.push('Answer provides a starting point');
  if (!improvements.length) improvements.push('Make the answer more concrete and structured');

  return {
    technicalScore,
    communicationScore,
    problemSolvingScore,
    confidenceScore,
    feedback: `This answer is a solid start. ${improvements[0]}. Focus on giving a clearer structure and concrete examples next time.`,
    strengths: strengths.slice(0, 3),
    improvements: improvements.slice(0, 3),
  };
}

function buildFallbackOverallFeedback({ jobRole, questions }) {
  const average = (arr) => Math.round(arr.reduce((sum, value) => sum + value, 0) / arr.length || 0);
  const technical = average(questions.map((q) => q.evaluation?.technicalScore || 0));
  const communication = average(questions.map((q) => q.evaluation?.communicationScore || 0));
  const problemSolving = average(questions.map((q) => q.evaluation?.problemSolvingScore || 0));
  const confidence = average(questions.map((q) => q.evaluation?.confidenceScore || 0));

  const strengths = [];
  const improvements = [];

  if (technical >= 70) strengths.push('Strong technical grounding');
  if (communication >= 70) strengths.push('Clear and effective communication');
  if (problemSolving >= 70) strengths.push('Good problem solving approach');
  if (confidence >= 70) strengths.push('Confident delivery');

  if (technical < 60) improvements.push('Add more technical depth');
  if (communication < 60) improvements.push('Structure answers more clearly');
  if (problemSolving < 60) improvements.push('Explain reasoning step by step');
  if (confidence < 60) improvements.push('Use more decisive language');

  const overallFeedback = `This mock interview gives you a useful performance snapshot for ${jobRole}. ` +
    `Your strongest areas appear to be ${strengths.slice(0, 2).join(' and ') || 'the basics'}, while the main improvement focus is ${improvements.slice(0, 2).join(' and ')}.`;

  return {
    overallFeedback,
    strengths: strengths.slice(0, 5),
    improvements: improvements.slice(0, 5),
  };
}

/**
 * Low-level call to the Gemini generateContent endpoint.
 * Requests JSON-mode output so responses can be parsed reliably.
 */
async function callGemini(prompt, { temperature = 0.5 } = {}) {
  if (!gemini.apiKey) {
    throw new ApiError(
      500,
      'GEMINI_API_KEY is not configured on the server. Add it to backend/.env.'
    );
  }

  let response;
  try {
    response = await fetch(`${ENDPOINT(gemini.model)}?key=${gemini.apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature,
          responseMimeType: 'application/json',
        },
      }),
    });
  } catch (networkErr) {
    throw new ApiError(502, `Could not reach Gemini API: ${networkErr.message}`);
  }

  if (!response.ok) {
    const errorBody = await response.text().catch(() => '');
    let parsedMessage = errorBody;
    try {
      const parsed = JSON.parse(errorBody);
      parsedMessage = parsed.error?.message || JSON.stringify(parsed);
    } catch (_parseErr) {
      parsedMessage = errorBody;
    }

    const retryAfterHeader = response.headers.get('retry-after');
    let retryAfter = retryAfterHeader ? Number(retryAfterHeader) : null;
    if (!retryAfter) {
      const retryMatch = /retry in\s*([\d.]+)s/i.exec(parsedMessage);
      if (retryMatch) {
        retryAfter = Math.ceil(Number(retryMatch[1]));
      }
    }

    if (response.status === 429) {
      throw new ApiError(
        429,
        `Gemini quota exceeded. ${parsedMessage || 'Check your Google AI Studio billing, quota, and rate limit settings.'}`,
        null,
        retryAfter
      );
    }

    throw new ApiError(
      response.status >= 500 ? 502 : response.status,
      `Gemini API request failed (${response.status}): ${parsedMessage.slice(0, 300)}`
    );
  }

  const data = await response.json();

  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || '';

  if (!text) {
    throw new ApiError(502, 'Gemini API returned an empty response.');
  }

  return extractJson(text);
}

/**
 * Analyze raw resume text into a structured snapshot: skills, experience
 * summary, estimated years of experience, and suggested target roles.
 */
async function analyzeResume(resumeText) {
  const prompt = `
You are an expert technical recruiter. Analyze the following resume text and
extract a structured snapshot of the candidate.

Resume text:
"""
${resumeText.slice(0, 12000)}
"""

Respond with ONLY a JSON object in exactly this shape (no markdown, no commentary):
{
  "skills": ["string", "..."],
  "experienceSummary": "2-3 sentence summary of their background",
  "estimatedYearsExperience": number,
  "suggestedRoles": ["string", "..."]
}
Limit "skills" to at most 15 of the most relevant items.
Limit "suggestedRoles" to at most 5 job titles that fit this candidate best.
`;
  return callGemini(prompt, { temperature: 0.3 });
}

/**
 * Generate a list of interview questions tailored to the candidate's resume
 * and the target job role.
 */
async function generateInterviewQuestions({
  resumeSummary,
  skills,
  jobRole,
  difficulty,
  numberOfQuestions,
}) {
  const prompt = `
You are an experienced interviewer at a top company hiring for the role of
"${jobRole}". You are interviewing a candidate with this background:

Summary: ${resumeSummary || 'Not provided'}
Key skills: ${(skills || []).join(', ') || 'Not provided'}

Create exactly ${numberOfQuestions} interview questions calibrated to a
"${difficulty}" difficulty level. Mix question types: include technical /
role-specific questions grounded in the candidate's actual skills, at least
one behavioral question, and at least one situational/problem-solving
question. Make questions specific to their background rather than generic.

Respond with ONLY a JSON array (no markdown, no commentary) in exactly this
shape:
[
  {
    "questionText": "string",
    "type": "technical" | "behavioral" | "situational" | "role-specific",
    "focusArea": "short label, e.g. 'React performance' or 'Leadership'"
  }
]
`;

  try {
    const result = await callGemini(prompt, { temperature: 0.7 });
    return Array.isArray(result) ? result : result.questions || [];
  } catch (err) {
    if (err.isApiError && err.statusCode === 429) {
      return buildFallbackQuestions({ resumeSummary, skills, jobRole, difficulty, numberOfQuestions });
    }
    throw err;
  }
}

/**
 * Evaluate a single candidate answer and produce the four scoring axes
 * plus written feedback.
 */
async function evaluateAnswer({ jobRole, question, answer }) {
  const prompt = `
You are an expert interview coach grading one answer from a mock interview
for the role of "${jobRole}".

Question (${question.type}, focus: ${question.focusArea || 'general'}):
"${question.questionText}"

Candidate's answer:
"""
${answer.slice(0, 6000)}
"""

Score the answer on four axes from 0-100 (0 = very poor, 100 = excellent):
- technicalScore: accuracy/depth of technical or role-relevant knowledge
- communicationScore: clarity, structure, conciseness of the explanation
- problemSolvingScore: quality of reasoning and approach to the problem
- confidenceScore: decisiveness and assuredness conveyed by the wording
  (an empty, very short, or "I don't know" style answer should score low
  on every axis)

Respond with ONLY a JSON object in exactly this shape:
{
  "technicalScore": number,
  "communicationScore": number,
  "problemSolvingScore": number,
  "confidenceScore": number,
  "feedback": "2-4 sentences of specific, constructive feedback on this answer",
  "strengths": ["short phrase", "..."],
  "improvements": ["short phrase", "..."]
}
Limit "strengths" and "improvements" to at most 3 items each.
`;

  try {
    return await callGemini(prompt, { temperature: 0.4 });
  } catch (err) {
    if (err.isApiError && err.statusCode === 429) {
      return buildFallbackEvaluation({ question, answer });
    }
    throw err;
  }
}

/**
 * Summarize an entire completed interview into overall feedback,
 * top strengths, and top improvement areas.
 */
async function generateOverallFeedback({ jobRole, questions }) {
  const transcript = questions
    .map(
      (q, i) =>
        `Q${i + 1} (${q.type}): ${q.questionText}\nAnswer: ${q.answerText || '(skipped)'}`
    )
    .join('\n\n');

  const prompt = `
You are an interview coach reviewing a complete mock interview transcript
for the role of "${jobRole}".

Transcript:
"""
${transcript.slice(0, 12000)}
"""

Write a holistic assessment of the candidate's overall performance across
the whole interview.

Respond with ONLY a JSON object in exactly this shape:
{
  "overallFeedback": "3-5 sentence summary of overall performance and readiness for this role",
  "strengths": ["short phrase", "..."],
  "improvements": ["short phrase", "..."]
}
Limit "strengths" and "improvements" to at most 5 items each.
`;

  try {
    return await callGemini(prompt, { temperature: 0.5 });
  } catch (err) {
    if (err.isApiError && err.statusCode === 429) {
      return buildFallbackOverallFeedback({ jobRole, questions });
    }
    throw err;
  }
}

module.exports = {
  analyzeResume,
  generateInterviewQuestions,
  evaluateAnswer,
  generateOverallFeedback,
};
