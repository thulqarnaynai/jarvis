# JARVIS - Personal AI Voice Assistant

Your personal AI assistant running 24/7 on a VPS. Web interface with voice I/O, email monitoring, calendar integration, and business research capabilities.

**Status:** Phase 1 - Automation Backbone (in progress)

---

## Features

- 🎙️ **Voice I/O** — Speak to Jarvis, receive voice responses (3-5s latency)
- 📧 **Email Monitoring** — Proactive alerts for important emails
- 📅 **Calendar Sync** — Knows your schedule, reminds you of upcoming events
- 🔍 **Business Research** — Find and vet contacts, gather background info
- ✉️ **Drafting** — Compose emails, messages, and outreach (with approval)
- 💬 **VM Replies** — Text replies to voice messages
- 🤖 **Smart Decisions** — Learns your patterns, suggests actions proactively

---

## Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- API keys:
  - Anthropic (Claude): https://console.anthropic.com
  - Google Cloud: https://cloud.google.com (for STT, TTS, Gmail, Calendar)
  - (Optional) ElevenLabs: https://elevenlabs.io (for premium voice quality)

### 1. Setup

```bash
cd jarvis
npm install
cp .env.example .env
```

### 2. Configure APIs

#### Google Cloud Setup
1. Create a project at https://cloud.google.com
2. Enable APIs:
   - Cloud Speech-to-Text
   - Google Cloud Text-to-Speech
   - Gmail API
   - Google Calendar API
3. Create a service account and download JSON credentials
4. Set in `.env`:
   ```
   GOOGLE_API_KEY=your_api_key
   GOOGLE_CREDENTIALS_PATH=/path/to/credentials.json
   ```

#### Anthropic Setup
1. Get API key from https://console.anthropic.com
2. Add to `.env`:
   ```
   ANTHROPIC_API_KEY=sk-ant-...
   ```

### 3. Run

```bash
npm start
# or for development with auto-reload:
npm run dev
```

Server runs on `http://localhost:3000`

---

## Architecture

```
┌─────────────────────────────────────┐
│     Your Laptop Browser             │
│  (Frontend: web app + mic)          │
└──────────────┬──────────────────────┘
               │ WebSocket
               ▼
┌─────────────────────────────────────┐
│    Hostinger VPS (Backend)          │
│                                     │
│  ┌───────────────────────────────┐  │
│  │  Web Server (Express + WS)    │  │
│  └───────────────────────────────┘  │
│               │                      │
│  ┌────┬──────┴──────┬────┬───────┐  │
│  ▼    ▼             ▼    ▼       ▼  │
│  STT  LLM(Claude)  TTS   Email  Cal │
│  │    │            │     │       │  │
│  └────┴────────────┴─────┴───────┘  │
└─────────────────────────────────────┘
```

---

## Project Structure

```
jarvis/
├── server/
│   ├── index.js              # Main server + WebSocket
│   ├── modules/
│   │   ├── heartbeat.js      # Proactive monitoring (email, calendar)
│   │   ├── stt.js            # Speech-to-Text (Google)
│   │   ├── llm.js            # LLM Brain (Claude)
│   │   ├── tts.js            # Text-to-Speech (ElevenLabs/Google)
│   │   ├── integrations.js   # Gmail, Calendar, Telegram
│   │   ├── taskQueue.js      # Background task management
│   │   └── notificationQueue.js  # Alert handling
│   └── utils/
│       ├── research.js       # Business research toolkit
│       └── email.js          # Email drafting & sending
│
├── public/
│   ├── index.html            # Web interface
│   ├── style.css             # Styling
│   └── client.js             # Frontend client
│
├── package.json
├── .env.example
└── README.md
```

---

## Configuration

### Heartbeat Monitoring
Edit timing in `server/modules/heartbeat.js`:
```javascript
cron.schedule('*/30 * * * *', checkAll);  // Every 30 minutes
```

### LLM System Prompt
Edit in `server/modules/llm.js`:
```javascript
const SYSTEM_PROMPT = `You are Jarvis...`
```

### Voice Settings
- **STT:** Google Cloud Speech-to-Text (free tier available)
- **TTS:** ElevenLabs or Google Cloud (configure in `tts.js`)
- **Model:** Claude Haiku 4.5 (fast, cheap)

---

## Development Phases

### ✅ Phase 1: Automation Backbone (Week 1)
- [x] Project setup & structure
- [x] Backend server (Express + WebSocket)
- [x] Heartbeat system scaffolding
- [ ] Gmail/Calendar integration (needs testing)
- [ ] Decision logic implementation

### 🟡 Phase 2: Voice I/O (Week 2)
- [ ] WebSocket streaming audio
- [ ] STT integration & testing
- [ ] TTS synthesis
- [ ] Frontend web app
- [ ] Mic + speaker handling

### 🔵 Phase 3: Business Research (Week 3)
- [ ] Contact finder
- [ ] OSINT toolkit
- [ ] Email drafter
- [ ] VM text reply handler

### 🟢 Phase 4: Polish & Testing (Week 4)
- [ ] Performance tuning
- [ ] Error handling & recovery
- [ ] Security hardening
- [ ] User documentation

---

## Testing

### Manual Testing (Local)

1. **Server Health**
   ```bash
   curl http://localhost:3000/health
   ```

2. **Context Check**
   ```bash
   curl http://localhost:3000/context
   ```

3. **WebSocket Echo**
   ```bash
   wscat -c ws://localhost:3000
   ```

### Browser Testing
1. Open http://localhost:3000
2. Click mic button → speak
3. Check browser console for debug info

---

## API Reference

### WebSocket Messages

#### Client → Server (Voice Input)
```json
{
  "type": "audio",
  "audio": "base64_encoded_audio"
}
```

#### Client → Server (Text Input)
```json
{
  "type": "text",
  "text": "your message here"
}
```

#### Server → Client (Response)
```json
{
  "type": "audio",
  "audio": "base64_encoded_response",
  "text": "transcribed response text"
}
```

#### Server → Client (Status)
```json
{
  "type": "status",
  "message": "Processing..."
}
```

---

## Troubleshooting

### WebSocket Connection Issues
- Check firewall allows port 3000
- Ensure `.env` is properly configured
- Check browser console for errors

### No Audio Output
- Verify `ELEVENLABS_API_KEY` or `GOOGLE_API_KEY` is set
- Check TTS provider quota not exceeded
- Test with curl: `curl http://localhost:3000/health`

### STT Not Working
- Verify `GOOGLE_API_KEY` is set
- Check browser microphone permissions
- Test with browser dev tools

### Gmail/Calendar Not Syncing
- Verify `GOOGLE_CREDENTIALS_PATH` points to valid JSON
- Check service account has required permissions
- Run: `curl http://localhost:3000/context`

---

## Deployment

### VPS Setup (Hostinger)

1. SSH into VPS:
   ```bash
   ssh user@your-vps-ip
   ```

2. Clone/upload jarvis folder

3. Install Node.js:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```

4. Setup environment:
   ```bash
   cd jarvis
   npm install
   cp .env.example .env
   # Edit .env with real API keys
   ```

5. Use PM2 for persistent running:
   ```bash
   npm install -g pm2
   pm2 start server/index.js --name "jarvis"
   pm2 startup
   pm2 save
   ```

6. Setup reverse proxy (nginx):
   ```nginx
   server {
       listen 80;
       server_name jarvis.yourserver.com;
       
       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection "upgrade";
       }
   }
   ```

---

## Security Notes

- Never commit `.env` with real API keys
- Use environment variables for all secrets
- Rate-limit API endpoints in production
- Validate all WebSocket messages
- Use HTTPS/WSS in production
- Restrict Gmail/Calendar scopes to minimum needed

---

## Future Enhancements

- [ ] Mobile app (iOS/Android)
- [ ] Persistent conversation history (PostgreSQL)
- [ ] Advanced OSINT (public records, social media aggregation)
- [ ] Multi-user support
- [ ] Custom knowledge base
- [ ] Scheduled reports & briefings
- [ ] Integration with Slack, Discord, Teams
- [ ] Voice cloning (Jarvis personality)

---

## Contributing

This is a personal project. Feedback welcome!

---

## License

MIT

---

**Built by Thulqarnayn** 🤖  
*Freeing the world with tech, one assistant at a time.*
