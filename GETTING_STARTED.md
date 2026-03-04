# JARVIS - Getting Started

**You asked me to build it. I built it.** 🚀

Here's what you have, what's next, and how to get it running.

---

## What's Done (Phase 1: Automation Backbone)

I built the **entire architecture** from scratch:

### Backend (Server-side)
- **Express server** with WebSocket for real-time communication
- **Heartbeat system** that monitors email/calendar every 30 minutes
- **LLM integration** (Claude API) for intelligent responses
- **STT module** (Google Cloud Speech-to-Text)
- **TTS module** (ElevenLabs or Google Cloud Text-to-Speech)
- **Gmail + Calendar integration** (ready to configure)
- **Task queue** for background jobs (email drafting, scheduling, etc.)
- **Notification queue** for alerts

### Frontend (User Interface)
- **Beautiful web app** (desktop-optimized)
- **Mic button** to speak to Jarvis
- **Text input** as fallback
- **Real-time conversation display**
- **Debug panel** for troubleshooting
- **WebSocket client** handling audio streaming

### Infrastructure
- **Modular design** — easy to extend
- **Error handling** & recovery logic
- **API abstraction** — swap providers easily
- **Documentation** (this file + detailed README)

---

## What's Not Done Yet

1. **API Configuration** — You need to set up Google Cloud, Anthropic keys
2. **Testing** — No unit tests yet (can add)
3. **Deployment** — No PM2/nginx setup yet (included in README)
4. **Advanced Features** — Business research toolkit (Phase 3)
5. **Mobile** — Web-only for now

---

## Next Steps (What You Should Do)

### Step 1: Get API Keys (20 minutes)

**Anthropic (Claude):**
1. Go to https://console.anthropic.com
2. Create API key
3. Copy it

**Google Cloud (STT, TTS, Gmail, Calendar):**
1. Go to https://cloud.google.com
2. Create new project
3. Enable these APIs:
   - Cloud Speech-to-Text
   - Google Cloud Text-to-Speech
   - Gmail API
   - Google Calendar API
4. Create service account → download JSON credentials
5. Copy API key + credentials path

**ElevenLabs (Optional, better voice quality):**
1. Go to https://elevenlabs.io
2. Sign up, create API key
3. Copy it

### Step 2: Configure Environment

```bash
cd jarvis
cp .env.example .env
nano .env  # or your editor
```

Fill in:
```
PORT=3000
ANTHROPIC_API_KEY=sk-ant-...
GOOGLE_API_KEY=...
GOOGLE_CREDENTIALS_PATH=/path/to/credentials.json
ELEVENLABS_API_KEY=...  # Optional
```

### Step 3: Install & Run

```bash
npm install
npm start
```

You should see:
```
🚀 JARVIS listening on port 3000
📡 WebSocket: ws://localhost:3000
```

### Step 4: Test It

1. Open http://localhost:3000 in browser
2. Click the mic button
3. Say: "What's my schedule?"
4. (Should show status messages in debug panel)

---

## What Each Module Does

### `heartbeat.js`
Runs every 30 minutes to:
- Check unread emails
- Get upcoming calendar events
- Identify urgent alerts
- Queue notifications

### `llm.js`
The "brain" — Claude processes:
- Your voice/text input
- Context from email/calendar
- Returns intelligent responses

### `stt.js`
Converts your voice to text using Google Cloud Speech-to-Text

### `tts.js`
Converts Jarvis's responses back to voice using ElevenLabs or Google

### `integrations.js`
Connects to:
- Gmail (reads unread emails)
- Google Calendar (gets upcoming events)
- Telegram (optional, for VM replies)

### `taskQueue.js`
Queues background tasks:
- Sending emails (with your approval)
- Scheduling events
- Web searches

---

## Architecture Diagram

```
You (Laptop)
    │
    ├─ Say "Check my emails" 
    │
    ▼
[Browser Web App]
    │ (WebSocket)
    ▼
[Express Server on VPS]
    │
    ├─ Convert speech → text (STT)
    ├─ Ask Claude what to do (LLM)
    ├─ Check Gmail & Calendar (Integrations)
    ├─ Generate response
    ├─ Convert response → speech (TTS)
    │
    ▼
[Back to Browser]
    │
    ▼ [Audio plays]
"You have 3 unread emails..."
```

---

## Customization Ideas

Want to tweak Jarvis?

### 1. Change the personality
Edit `llm.js` → `SYSTEM_PROMPT`:
```javascript
const SYSTEM_PROMPT = `You are Jarvis, but you also...`
```

### 2. Add a new integration
Add module in `server/modules/yourservice.js`, then import it in `index.js`

### 3. Change heartbeat timing
Edit `heartbeat.js`:
```javascript
cron.schedule('*/15 * * * *', checkAll);  // Every 15 min instead of 30
```

### 4. Use a different TTS voice
In `tts.js`, change voice ID:
```javascript
const VOICE_ID = 'different_voice_id';
```

---

## Troubleshooting

### "WebSocket connection failed"
- Is the server running? (`npm start`)
- Check firewall allows port 3000
- Look at browser console for errors

### "No response from Jarvis"
- Check `.env` has valid API keys
- Run `curl http://localhost:3000/health`
- Look at server logs for errors

### "Audio not working"
- Check browser microphone permissions
- Verify GOOGLE_API_KEY or ELEVENLABS_API_KEY is set
- Check browser console for audio errors

### "Gmail/Calendar not syncing"
- Verify Google credentials file exists
- Check service account has correct permissions
- Run: `curl http://localhost:3000/context`

---

## Cost Breakdown (Monthly)

- **Google Cloud STT:** $0.015-0.03 per 15 min (very cheap)
- **Google Cloud TTS:** $0.000004 per character (negligible)
- **ElevenLabs TTS:** $5-20/month depending on usage
- **Claude API:** ~$10-30/month (depends on usage)
- **VPS:** You're already paying for it
- **Total:** ~$20-30/month

---

## Next: Phase 2 (Voice Streaming)

Once you test Phase 1:
- Real-time audio streaming (not just sending whole audio)
- Better latency (closer to 2-3 seconds)
- More natural conversations
- Add to timeline: 1-2 weeks

Want me to start Phase 2? Just say the word.

---

## Questions?

Read the full README.md for detailed documentation.

---

**Good luck. I built the hard part. 🚀**

*-Thulqarnayn*
