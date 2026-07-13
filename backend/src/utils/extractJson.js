// Gemini is asked to respond with raw JSON, but models occasionally wrap
// output in markdown fences or add stray text. This pulls out the first
// valid JSON object/array it can find and parses it.
function extractJson(rawText) {
  if (!rawText || typeof rawText !== 'string') {
    throw new Error('Empty AI response');
  }

  const cleaned = rawText
    .trim()
    .replace(/^```json/i, '')
    .replace(/^```/, '')
    .replace(/```$/, '')
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch (_err) {
    const objectMatch = cleaned.match(/\{[\s\S]*\}/);
    const arrayMatch = cleaned.match(/\[[\s\S]*\]/);
    const candidate = objectMatch?.[0] || arrayMatch?.[0];

    if (!candidate) {
      throw new Error('AI response did not contain parseable JSON');
    }
    return JSON.parse(candidate);
  }
}

module.exports = extractJson;
