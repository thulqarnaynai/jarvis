/**
 * Integrations Module
 * Connects to Gmail, Google Calendar, Telegram, etc.
 */

const { google } = require('googleapis');

let gmail, calendar;

async function initializeGoogle() {
  try {
    // Load credentials from environment
    const keyFile = process.env.GOOGLE_CREDENTIALS_PATH;
    if (!keyFile) {
      console.warn('⚠️ GOOGLE_CREDENTIALS_PATH not set - Google integrations disabled');
      return;
    }
    
    const auth = new google.auth.GoogleAuth({
      keyFile: keyFile,
      scopes: [
        'https://www.googleapis.com/auth/gmail.readonly',
        'https://www.googleapis.com/auth/calendar.readonly'
      ]
    });
    
    gmail = google.gmail({ version: 'v1', auth });
    calendar = google.calendar({ version: 'v3', auth });
    
    console.log('✓ Google integrations initialized');
  } catch (error) {
    console.error('Google integration error:', error);
  }
}

async function getEmails(limit = 5) {
  try {
    if (!gmail) return [];
    
    const response = await gmail.users.messages.list({
      userId: 'me',
      maxResults: limit,
      q: 'is:unread'
    });
    
    const emails = [];
    if (response.data.messages) {
      for (const msg of response.data.messages.slice(0, limit)) {
        const message = await gmail.users.messages.get({
          userId: 'me',
          id: msg.id,
          format: 'minimal'
        });
        
        const headers = message.data.payload.headers;
        emails.push({
          id: msg.id,
          from: headers.find(h => h.name === 'From')?.value || 'Unknown',
          subject: headers.find(h => h.name === 'Subject')?.value || '(no subject)',
          snippet: message.data.snippet
        });
      }
    }
    
    console.log(`📧 Retrieved ${emails.length} emails`);
    return emails;
  } catch (error) {
    console.error('Email fetch error:', error);
    return [];
  }
}

async function getCalendarEvents(days = 1) {
  try {
    if (!calendar) return [];
    
    const now = new Date();
    const later = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
    
    const response = await calendar.events.list({
      calendarId: 'primary',
      timeMin: now.toISOString(),
      timeMax: later.toISOString(),
      maxResults: 10,
      singleEvents: true,
      orderBy: 'startTime'
    });
    
    const events = (response.data.items || []).map(event => ({
      id: event.id,
      title: event.summary,
      start: event.start.dateTime || event.start.date,
      duration: event.end ? new Date(event.end.dateTime) - new Date(event.start.dateTime) : null
    }));
    
    console.log(`📅 Retrieved ${events.length} calendar events`);
    return events;
  } catch (error) {
    console.error('Calendar fetch error:', error);
    return [];
  }
}

async function getContext() {
  /**
   * Aggregates all context data for LLM
   * Returns: { emails, calendar, alerts, tasks, etc. }
   */
  
  const context = {
    timestamp: new Date(),
    emails: await getEmails(5),
    calendar: await getCalendarEvents(1),
    alerts: [],
    tasks: [],
    weather: null // Can be added later
  };
  
  return context;
}

// Initialize on module load
initializeGoogle();

module.exports = {
  initializeGoogle,
  getEmails,
  getCalendarEvents,
  getContext
};
