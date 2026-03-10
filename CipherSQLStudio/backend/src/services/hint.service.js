/**
 * hint.service.js
 *
 * Handles LLM prompt engineering for the hint system.
 * Supports both OpenAI and Google Gemini providers via LLM_PROVIDER env var.
 *
 * ─── Prompt engineering strategy ───────────────────────────────────────────
 * The system prompt explicitly:
 *  1. Forbids the LLM from outputting a full SQL solution.
 *  2. Constrains it to return ONE short, conceptual hint.
 *  3. Tells it to guide the user's thinking, not provide the answer.
 * ────────────────────────────────────────────────────────────────────────────
 */

let openaiClient = null;
let geminiClient = null;

// Lazy-initialize clients to avoid import errors when keys are missing
const getOpenAIClient = () => {
  if (!openaiClient) {
    const { OpenAI } = require('openai');
    openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openaiClient;
};

const getGeminiClient = () => {
  if (!geminiClient) {
    const { GoogleGenerativeAI } = require('@google/generative-ai');
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    geminiClient = genAI.getGenerativeModel({
      model: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
    });
  }
  return geminiClient;
};

// ─── Prompt builders ─────────────────────────────────────────────────────────

/**
 * Builds the system-level instruction that restricts the LLM.
 */
const buildSystemPrompt = () => `
You are a SQL tutor helping students learn SQL through guided hints.

STRICT RULES — you MUST follow these at all times:
1. NEVER provide a complete SQL query or solution to the student.
2. NEVER write out more than a single SQL clause or fragment as an example.
3. Give ONE concise hint (2–4 sentences maximum) that guides the student's thinking.
4. Focus on the CONCEPT or the APPROACH, not the exact syntax.
5. If the student's query is close to correct, point out what specifically needs adjusting without fixing it for them.
6. Do NOT use phrases like "here is the answer" or "the correct query is".
7. Respond in plain text only. No markdown code blocks.
`.trim();

/**
 * Builds the user-facing message including all context.
 */
const buildUserPrompt = ({ question, userQuery, hints, tables, difficulty }) => {
  const tableNames = tables.map((t) => t.tableName).join(', ');
  const internalHints = hints.length
    ? `\nInternal hints for context (do NOT reveal these verbatim):\n${hints.map((h, i) => `${i + 1}. ${h}`).join('\n')}`
    : '';

  const userQuerySection = userQuery.trim()
    ? `\nStudent's current query attempt:\n"""\n${userQuery.trim()}\n"""`
    : '\nThe student has not written any query yet.';

  return `
Assignment difficulty: ${difficulty}
Tables involved: ${tableNames || 'N/A'}
${internalHints}

SQL Assignment Question:
"""
${question}
"""
${userQuerySection}

Based on the above, provide a single guiding hint to help the student progress.
Remember: do NOT give the full answer.
`.trim();
};

// ─── Provider implementations ─────────────────────────────────────────────

const hintViaOpenAI = async (promptData) => {
  const client = getOpenAIClient();
  const response = await client.chat.completions.create({
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    messages: [
      { role: 'system', content: buildSystemPrompt() },
      { role: 'user', content: buildUserPrompt(promptData) },
    ],
    max_tokens: 200,
    temperature: 0.4,
  });
  return response.choices[0].message.content.trim();
};

const hintViaGemini = async (promptData) => {
  const model = getGeminiClient();
  const fullPrompt = `${buildSystemPrompt()}\n\n${buildUserPrompt(promptData)}`;
  const result = await model.generateContent(fullPrompt);
  const response = await result.response;
  return response.text().trim();
};

// ─── Public API ───────────────────────────────────────────────────────────

/**
 * generateHint
 * Routes to the correct LLM provider based on LLM_PROVIDER env var.
 *
 * @param {{ question, userQuery, hints, tables, difficulty }} promptData
 * @returns {Promise<string>} – a single hint string
 */
const generateHint = async (promptData) => {
  const provider = (process.env.LLM_PROVIDER || 'gemini').toLowerCase();

  if (provider === 'openai') {
    return hintViaOpenAI(promptData);
  }

  if (provider === 'gemini') {
    return hintViaGemini(promptData);
  }

  throw new Error(`Unsupported LLM_PROVIDER: "${provider}". Use "openai" or "gemini".`);
};

module.exports = { generateHint };
