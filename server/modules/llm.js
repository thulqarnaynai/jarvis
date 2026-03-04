/**
 * LLM Module
 * Claude AI brain for reasoning, decisions, and responses
 */

const Anthropic = require('@anthropic-ai/sdk');

const client = new Anthropic();

// System prompt for Jarvis
const SYSTEM_PROMPT = `You are Jarvis, a personal AI assistant. You are helpful, concise, and proactive.

Your role:
- Answer questions directly and efficiently
- Help with work, uni, side projects, and daily life
- Research business contacts and background information
- Manage scheduling and reminders
- Draft emails and communications
- Make quick decisions on routine tasks

Rules:
- Be conversational but efficient (keep responses under 2 minutes of speech)
- For sensitive actions (emails, calls), always ask for approval
- If you don't know something, say so clearly
- Prioritize what matters most to the user
- Suggest improvements proactively

Context provided: email summaries, calendar, upcoming events, pending tasks`;

async function process(userInput, context = {}) {
  try {
    // Build context message
    let contextStr = '';
    if (context.emails) {
      contextStr += `\nRecent emails (${context.emails.length}): ${context.emails.map(e => e.subject).join(', ')}`;
    }
    if (context.calendar) {
      contextStr += `\nUpcoming events: ${context.calendar.map(e => e.title).join(', ')}`;
    }
    if (context.alerts) {
      contextStr += `\nAlerts: ${context.alerts.join(', ')}`;
    }
    
    const fullPrompt = userInput + (contextStr ? `\n[Context: ${contextStr}]` : '');
    
    // Call Claude
    const message = await client.messages.create({
      model: 'claude-haiku-4-5',
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: [
        { role: 'user', content: fullPrompt }
      ]
    });
    
    // Extract response
    const response = message.content[0].text;
    console.log(`🧠 LLM response: ${response.substring(0, 50)}...`);
    
    return response;
  } catch (error) {
    console.error('LLM error:', error);
    throw error;
  }
}

async function analyze(context) {
  /**
   * Analyzes context and identifies alerts/priorities
   * Returns: { alerts: [], upcomingEvents: [], suggestions: [] }
   */
  
  try {
    const analysisPrompt = `Analyze this context and identify:
1. Urgent alerts (emails that need immediate attention, meetings starting soon, etc.)
2. Upcoming events (next 24 hours)
3. Suggested actions

Context:
${JSON.stringify(context, null, 2)}

Respond in JSON format with keys: alerts (array), upcomingEvents (array), suggestions (array)`;
    
    const message = await client.messages.create({
      model: 'claude-haiku-4-5',
      max_tokens: 512,
      messages: [
        { role: 'user', content: analysisPrompt }
      ]
    });
    
    const responseText = message.content[0].text;
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    return { alerts: [], upcomingEvents: [], suggestions: [] };
  } catch (error) {
    console.error('Analysis error:', error);
    return { alerts: [], upcomingEvents: [], suggestions: [] };
  }
}

module.exports = { process, analyze };
