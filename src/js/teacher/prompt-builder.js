/* Neural Quest — prompt-builder.js
   Shared by teacher-tools.html's two modes (generate a question / explore a
   topic). Assembles a copy-ready prompt for any AI chat tool the
   teacher or student already uses, then validates and previews whatever gets
   pasted back — the same manual paste-based, zero-backend, zero-API-key
   pattern teacher.html already uses for its export/aggregate cycle. */

const NQPromptBuilder = {
  buildPrompt(fields, mode) {
    const wantVideo = fields.wantVideo !== false;
    const videoLine = wantVideo
      ? 'Also suggest one real, well-known YouTube video (under 8 minutes) that explains this visually for a beginner, with its title and a short reason it fits.'
      : '';

    if (mode === 'question') {
      return [
        `Topic: ${fields.topic}`,
        `Question type: ${fields.questionType}, written for: ${fields.audience || 'a Grade 9-12 student'}.`,
        videoLine,
        '',
        'Respond ONLY with a JSON object, no markdown formatting and no extra text, matching exactly this shape:',
        '{"question": "...", "options": ["...", "...", "...", "..."], "correctIndex": 0, "explanation": "...", "videoSuggestion": {"title": "...", "reason": "..."}}',
        '(For a true/false or short-answer question, "options" can have 2 entries instead of 4.)',
      ].filter(Boolean).join('\n');
    }

    // mode === 'topic'
    return [
      `I want to understand this topic: ${fields.topic}`,
      `Written for: ${fields.audience || 'a Grade 9-12 student who has finished a basic neural-networks course'}.`,
      videoLine,
      '',
      'Respond ONLY with a JSON object, no markdown formatting and no extra text, matching exactly this shape:',
      '{"explanation": "...", "learningSteps": ["...", "...", "..."], "videoSuggestion": {"title": "...", "reason": "..."}}',
    ].filter(Boolean).join('\n');
  },

  parseResponse(jsonText, mode) {
    let parsed;
    try {
      parsed = JSON.parse(jsonText.trim());
    } catch (e) {
      return { error: "That doesn't look like valid JSON — check you copied the whole reply." };
    }
    if (mode === 'question') {
      if (!parsed.question || !Array.isArray(parsed.options) || typeof parsed.correctIndex !== 'number') {
        return { error: 'Missing required fields — need "question", "options" (array), and "correctIndex" (number).' };
      }
    } else if (!parsed.explanation || !Array.isArray(parsed.learningSteps)) {
      return { error: 'Missing required fields — need "explanation" and "learningSteps" (array).' };
    }
    return { data: parsed };
  },

  toCodeSnippet(parsed, mode) {
    if (mode === 'question') {
      return '  {\n' +
        `    text: ${JSON.stringify(parsed.question)},\n` +
        `    options: ${JSON.stringify(parsed.options)},\n` +
        `    correctIndex: ${parsed.correctIndex},\n` +
        '  },';
    }
    return '  {\n' +
      `    id: ${JSON.stringify((parsed.title || 'topic').toLowerCase().replace(/[^a-z0-9]+/g, '-'))},\n` +
      `    title: ${JSON.stringify(parsed.title || '')},\n` +
      `    explanation: ${JSON.stringify(parsed.explanation)},\n` +
      `    learningSteps: ${JSON.stringify(parsed.learningSteps)},\n` +
      `    videoSuggestion: ${JSON.stringify(parsed.videoSuggestion || { title: null, reason: '' })},\n` +
      '  },';
  },
};
