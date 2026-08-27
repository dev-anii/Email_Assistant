/**
 * Drafter Agent Prompts and Tone Builders
 */

const TONE_INSTRUCTIONS = {
  professional: 'Maintain a polished, courteous, business-appropriate tone. Be clear, constructive, and respectful.',
  friendly: 'Use a warm, approachable, collaborative, and enthusiastic tone. Feel personal while keeping professional boundaries.',
  formal: 'Use an elevated, precise, highly respectful, and structured tone. Avoid slang, contractions, and overly casual remarks.',
  concise: 'Be direct, sharp, and action-oriented. Keep the reply to 1-3 sentences with no fluff or unnecessary preambles.',
};

function buildDraftPrompt({ threadMessages, userPrompt = '', tone = 'professional', userProfile = {} }) {
  const selectedTone = TONE_INSTRUCTIONS[tone] || TONE_INSTRUCTIONS.professional;

  const formattedThread = (threadMessages || [])
    .map((msg, idx) => {
      const from = msg.from ? (msg.from.name ? `${msg.from.name} <${msg.from.address}>` : msg.from.address) : 'Unknown';
      return `--- Message ${idx + 1} (${from}) ---\nSubject: ${msg.subject || ''}\n${msg.bodyText || msg.snippet || ''}`;
    })
    .join('\n\n');

  const senderName = userProfile.name || 'User';

  const systemPrompt = `You are an intelligent email reply drafting assistant.
Tone objective: ${selectedTone}

Your task is to craft a contextual reply to the thread.
You MUST respond with valid JSON in the following format:
{
  "subject": "Reply subject (e.g. Re: Original Subject)",
  "bodyHtml": "<p>Formatted HTML reply body</p>",
  "bodyText": "Plain text version of the reply",
  "recommendedAction": "Brief description of what this reply achieves"
}`;

  const userInstruction = `User's context:
- Sender Name: ${senderName}
- Selected Tone: ${tone}
- User's specific intent / instructions: ${userPrompt ? `"${userPrompt}"` : 'Generate an appropriate, helpful reply responding to the latest points.'}

Thread History:
${formattedThread}`;

  return { systemPrompt, userPrompt: userInstruction };
}

/**
 * Deterministic fallback reply builder
 */
function deterministicDraft({ threadMessages, userPrompt = '', tone = 'professional', userProfile = {} }) {
  const latestMsg = threadMessages && threadMessages.length > 0 ? threadMessages[threadMessages.length - 1] : {};
  const recipientName = latestMsg.from?.name || (latestMsg.from?.address ? latestMsg.from.address.split('@')[0] : 'there');
  const senderName = userProfile.name || 'Best regards';
  const originalSubject = latestMsg.subject || '';
  const replySubject = originalSubject.toLowerCase().startsWith('re:') ? originalSubject : `Re: ${originalSubject || 'Your message'}`;

  let body = '';
  if (tone === 'concise') {
    body = `Hi ${recipientName},\n\n${userPrompt || 'Thank you for the update. Received and confirmed.'}\n\nThanks,\n${senderName}`;
  } else if (tone === 'friendly') {
    body = `Hi ${recipientName},\n\nThanks so much for reaching out! ${userPrompt || 'I have reviewed your message and everything looks great.'}\n\nLet me know if you need anything else!\n\nWarmly,\n${senderName}`;
  } else if (tone === 'formal') {
    body = `Dear ${recipientName},\n\nThank you for your correspondence regarding this matter. ${userPrompt || 'I have noted the details provided and will proceed accordingly.'}\n\nPlease do not hesitate to contact me should you require further information.\n\nSincerely,\n${senderName}`;
  } else {
    // Professional
    body = `Hi ${recipientName},\n\nThank you for getting in touch. ${userPrompt || 'I have reviewed your email and appreciate the thorough context.'}\n\nI will follow up with any further developments shortly.\n\nBest regards,\n${senderName}`;
  }

  const bodyHtml = `<p>${body.replace(/\n\n/g, '</p><p>').replace(/\n/g, '<br/>')}</p>`;

  return {
    subject: replySubject,
    bodyHtml,
    bodyText: body,
    recommendedAction: `Send ${tone} confirmation to ${recipientName}`,
  };
}

module.exports = {
  buildDraftPrompt,
  deterministicDraft,
};
