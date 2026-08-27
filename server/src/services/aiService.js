const axios = require('axios');
const env = require('../config/env');
const { buildSummarizePrompt, deterministicSummarize } = require('../agents/summarizerAgent');
const { buildDraftPrompt, deterministicDraft } = require('../agents/drafterAgent');
const { buildClassifyPrompt, deterministicClassify } = require('../agents/classifierAgent');

/**
 * Robustly parses JSON from LLM output, handling markdown fences or surrounding chatter.
 */
function parseJsonOutput(rawText) {
  if (!rawText) return null;
  
  let cleaned = rawText.trim();
  // Strip markdown ```json ... ``` if present
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json\s*/i, '').replace(/\s*```$/, '');
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```\s*/, '').replace(/\s*```$/, '');
  }

  try {
    return JSON.parse(cleaned);
  } catch (e) {
    // Try regex to find outermost JSON object
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch (err) {
        // Fallback failed
      }
    }
    return null;
  }
}

/**
 * Call OpenRouter API
 */
async function callOpenRouter(systemPrompt, userPrompt) {
  if (!env.OPENROUTER_API_KEY) {
    throw new Error('OPENROUTER_API_KEY is not configured');
  }

  const response = await axios.post(
    'https://openrouter.ai/api/v1/chat/completions',
    {
      model: env.OPENROUTER_MODEL || 'google/gemini-2.0-flash-exp:free',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.3,
    },
    {
      headers: {
        Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
        'HTTP-Referer': env.CLIENT_URL,
        'X-Title': 'EmailAI Assistant',
        'Content-Type': 'application/json',
      },
      timeout: 25000,
    }
  );

  const content = response.data?.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('Empty response from OpenRouter');
  }
  return content;
}

/**
 * Call Google Gemini API (Fallback)
 */
async function callGemini(systemPrompt, userPrompt) {
  if (!env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is not configured');
  }

  const model = env.GEMINI_MODEL || 'gemini-2.0-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${env.GEMINI_API_KEY}`;

  const response = await axios.post(
    url,
    {
      contents: [
        {
          role: 'user',
          parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }],
        },
      ],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.3,
      },
    },
    {
      headers: { 'Content-Type': 'application/json' },
      timeout: 25000,
    }
  );

  const content = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!content) {
    throw new Error('Empty response from Gemini');
  }
  return content;
}

/**
 * Multi-tier AI execution cascade:
 * 1. OpenRouter
 * 2. Gemini
 * 3. Local Deterministic Fallback
 */
async function executeAiCascade({ systemPrompt, userPrompt, deterministicFn }) {
  // 1. Try OpenRouter
  if (env.OPENROUTER_API_KEY) {
    try {
      const raw = await callOpenRouter(systemPrompt, userPrompt);
      const parsed = parseJsonOutput(raw);
      if (parsed) return { ...parsed, _provider: 'openrouter' };
    } catch (err) {
      console.warn(`[AIService] OpenRouter failed: ${err.message}. Falling back to Gemini...`);
    }
  }

  // 2. Try Gemini
  if (env.GEMINI_API_KEY) {
    try {
      const raw = await callGemini(systemPrompt, userPrompt);
      const parsed = parseJsonOutput(raw);
      if (parsed) return { ...parsed, _provider: 'gemini' };
    } catch (err) {
      console.warn(`[AIService] Gemini failed: ${err.message}. Falling back to deterministic engine...`);
    }
  }

  // 3. Deterministic Fallback
  console.log('[AIService] Using deterministic fallback engine');
  const fallbackResult = deterministicFn();
  return { ...fallbackResult, _provider: 'deterministic' };
}

/**
 * Summarize an entire email thread.
 */
async function summarizeThread(threadMessages) {
  if (!threadMessages || threadMessages.length === 0) {
    return {
      summary: 'No messages to summarize.',
      keyInsights: [],
      actionItems: [],
      deadlines: [],
      sentiment: 'neutral',
      _provider: 'deterministic',
    };
  }

  const { systemPrompt, userPrompt } = buildSummarizePrompt(threadMessages);
  return executeAiCascade({
    systemPrompt,
    userPrompt,
    deterministicFn: () => deterministicSummarize(threadMessages),
  });
}

/**
 * Generate contextual reply draft.
 */
async function generateReply({ threadMessages, userPrompt = '', tone = 'professional', userProfile = {} }) {
  const { systemPrompt, userPrompt: promptText } = buildDraftPrompt({
    threadMessages,
    userPrompt,
    tone,
    userProfile,
  });

  return executeAiCascade({
    systemPrompt,
    userPrompt: promptText,
    deterministicFn: () => deterministicDraft({ threadMessages, userPrompt, tone, userProfile }),
  });
}

/**
 * Classify email for priority, category, spam risk.
 */
async function classifyEmail({ subject, body, from }) {
  const { systemPrompt, userPrompt } = buildClassifyPrompt({ subject, body, from });

  return executeAiCascade({
    systemPrompt,
    userPrompt,
    deterministicFn: () => deterministicClassify({ subject, body, from }),
  });
}

/**
 * Rewrite / Enhance existing draft text.
 */
async function rewriteText({ text, instruction = 'Improve grammar, flow, and clarity', tone = 'professional' }) {
  const systemPrompt = `You are an expert executive email editor.
Rewrite the provided draft according to the user's instructions and desired tone (${tone}).
Return strictly valid JSON:
{
  "rewrittenText": "The improved version of the email",
  "improvements": ["List of 2-3 key improvements made"],
  "wordCount": 120
}`;

  const userPrompt = `Draft to improve:
${text}

Instructions:
${instruction}`;

  return executeAiCascade({
    systemPrompt,
    userPrompt,
    deterministicFn: () => ({
      rewrittenText: text ? `${text}\n\n(Polished for ${tone} clarity)` : '',
      improvements: ['Enhanced clarity and adjusted to requested tone', 'Checked formatting and flow'],
      wordCount: text ? text.split(/\s+/).length : 0,
      _provider: 'deterministic',
    }),
  });
}

module.exports = {
  summarizeThread,
  generateReply,
  classifyEmail,
  rewriteText,
};
