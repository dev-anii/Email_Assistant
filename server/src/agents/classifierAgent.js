/**
 * Classifier Agent Prompts and Logic
 */

function buildClassifyPrompt({ subject = '', body = '', from = {} }) {
  const senderStr = from.name ? `${from.name} <${from.address}>` : (from.address || 'Unknown');

  const systemPrompt = `You are an AI Email Triage and Security Engine.
Analyze inbound messages to evaluate priority, functional category, sentiment, and spam/phishing risk.

Respond ONLY with valid JSON:
{
  "priority": "urgent" | "high" | "medium" | "low",
  "category": "work" | "personal" | "promotions" | "spam",
  "spamRisk": "low" | "medium" | "high",
  "reasoning": "Brief explanation for priority and categorization",
  "detectedDeadlines": ["YYYY-MM-DD" or explicit relative dates]
}`;

  const userPrompt = `Message to evaluate:
From: ${senderStr}
Subject: ${subject}
Content:
${body}`;

  return { systemPrompt, userPrompt };
}

/**
 * Deterministic fallback classifier
 */
function deterministicClassify({ subject = '', body = '', from = {} }) {
  const content = `${subject} ${body}`.toLowerCase();
  const fromStr = (from.address || '').toLowerCase();

  let priority = 'medium';
  let category = 'work';
  let spamRisk = 'low';

  // Urgent keywords
  if (/urgent|emergency|asap|critical|immediate response|action required immediately|security alert/i.test(content)) {
    priority = 'urgent';
  } else if (/important|deadline|by end of day|action item|meeting today|payment due/i.test(content)) {
    priority = 'high';
  } else if (/newsletter|digest|weekly update|fyi|no action needed/i.test(content)) {
    priority = 'low';
  }

  // Categories
  if (/unsubscribe|sale|discount|% off|promo|special offer|deals|limited time/i.test(content)) {
    category = 'promotions';
    priority = priority === 'urgent' ? 'medium' : 'low';
  } else if (/lottery|claim your prize|wire transfer|bitcoin|verify your bank password|account suspended click here/i.test(content)) {
    category = 'spam';
    spamRisk = 'high';
    priority = 'low';
  } else if (fromStr.includes('gmail.com') || fromStr.includes('yahoo.com') || fromStr.includes('hotmail.com') || /family|dinner|weekend|catching up|mom|dad/i.test(content)) {
    category = 'personal';
  }

  return {
    priority,
    category,
    spamRisk,
    reasoning: `Categorized as ${category} with ${priority} priority based on keyword and sender heuristics.`,
    detectedDeadlines: [],
  };
}

module.exports = {
  buildClassifyPrompt,
  deterministicClassify,
};
