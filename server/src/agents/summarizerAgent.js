/**
 * Summarizer Agent Prompts and Formatters
 */

function buildSummarizePrompt(threadMessages) {
  const formattedThread = threadMessages
    .map((msg, idx) => {
      const from = msg.from ? (msg.from.name ? `${msg.from.name} <${msg.from.address}>` : msg.from.address) : 'Unknown';
      const date = msg.internalDate ? new Date(msg.internalDate).toLocaleString() : 'Unknown Date';
      const cleanBody = cleanEmailBody(msg.bodyText || msg.snippet || '');
      return `--- Message ${idx + 1} | From: ${from} | Date: ${date} ---
Subject: ${msg.subject || '(No Subject)'}
${cleanBody}`;
    })
    .join('\n\n');

  const systemPrompt = `You are an executive AI Email Assistant specializing in summarizing multi-party email threads.
Your goal is to extract core discussions, decisions, actionable tasks, and upcoming deadlines accurately and concisely.

Always respond in strictly valid JSON format with this exact schema:
{
  "summary": "Concise 2-4 sentence executive overview of the entire conversation thread.",
  "keyInsights": ["List of 2-5 key points or decisions made in the thread"],
  "actionItems": [
    {
      "task": "Specific actionable next step",
      "assignee": "Name of person responsible if known, or 'You'",
      "priority": "high" | "medium" | "low"
    }
  ],
  "deadlines": ["ISO 8601 date string (YYYY-MM-DD) or explicit temporal reference like '2025-03-01'"],
  "sentiment": "positive" | "neutral" | "negative" | "urgent"
}`;

  const userPrompt = `Please analyze and summarize the following email thread:

${formattedThread}`;

  return { systemPrompt, userPrompt };
}

/**
 * Strips email quote noise ("> ...", "On [date], [user] wrote:", etc.)
 */
function cleanEmailBody(text) {
  if (!text) return '';
  return text
    .split('\n')
    .filter((line) => {
      const trimmed = line.trim();
      if (trimmed.startsWith('>')) return false;
      if (/^On\s+.*wrote:$/i.test(trimmed)) return false;
      if (/^From:\s+/i.test(trimmed)) return false;
      if (/^Sent from my (iPhone|Galaxy|device|iPad)/i.test(trimmed)) return false;
      return true;
    })
    .join('\n')
    .trim();
}

/**
 * Deterministic fallback summarizer if LLMs are unavailable
 */
function deterministicSummarize(threadMessages) {
  const latestMsg = threadMessages[threadMessages.length - 1] || {};
  const firstMsg = threadMessages[0] || {};
  const cleanBody = cleanEmailBody(latestMsg.bodyText || latestMsg.snippet || '');
  const cleanSubject = latestMsg.subject || firstMsg.subject || 'Email Conversation';
  
  const words = cleanBody.split(/\s+/).slice(0, 45).join(' ');
  const summary = `Thread regarding "${cleanSubject}". Most recent discussion from ${latestMsg.from?.name || 'sender'}: "${words}..."`;

  const actionItems = [];
  if (/please|can you|could you|action required|need you to/i.test(cleanBody)) {
    actionItems.push({
      task: 'Review email and reply to requested points',
      completed: false,
      priority: 'high',
    });
  }
  if (/schedule|meeting|call|sync|demo/i.test(cleanBody)) {
    actionItems.push({
      task: 'Coordinate calendar availability for upcoming meeting',
      completed: false,
      priority: 'medium',
    });
  }
  if (actionItems.length === 0) {
    actionItems.push({
      task: 'Review latest updates and archive if no further action needed',
      completed: false,
      priority: 'low',
    });
  }

  // Detect simple date references
  const deadlines = [];
  const dateMatch = cleanBody.match(/\b(?:by|before|on|due)\s+(monday|tuesday|wednesday|thursday|friday|tomorrow|next week|\d{1,2}(?:st|nd|rd|th)?\s+[A-Za-z]+)\b/i);
  if (dateMatch) {
    deadlines.push(dateMatch[0]);
  }

  return {
    summary,
    keyInsights: [
      `Conversation with ${latestMsg.from?.name || latestMsg.from?.address || 'participant'} regarding ${cleanSubject}.`,
      `Total messages in thread: ${threadMessages.length}.`,
    ],
    actionItems,
    deadlines,
    sentiment: /urgent|asap|critical|immediately/i.test(cleanBody) ? 'urgent' : 'neutral',
  };
}

module.exports = {
  buildSummarizePrompt,
  cleanEmailBody,
  deterministicSummarize,
};
