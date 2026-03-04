/**
 * JARVIS Backend Server
 * Main entry point - WebSocket + HTTP server for voice AI assistant
 */

const express = require('express');
const WebSocket = require('ws');
const http = require('http');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Middleware
app.use(express.json());
app.use(express.static('public'));

// Import modules
const heartbeat = require('./modules/heartbeat');
const sttHandler = require('./modules/stt');
const llmHandler = require('./modules/llm');
const ttsHandler = require('./modules/tts');
const taskQueue = require('./modules/taskQueue');
const integrations = require('./modules/integrations');

// Initialize
console.log('🤖 JARVIS starting up...');

// Start heartbeat monitoring (proactive tasks)
heartbeat.start();

// WebSocket connection handler
wss.on('connection', (ws) => {
  console.log('✓ Client connected (WebSocket)');
  
  ws.on('message', async (data) => {
    try {
      const message = JSON.parse(data);
      
      if (message.type === 'audio') {
        // Handle voice input
        handleVoiceInput(ws, message.audio);
      } else if (message.type === 'text') {
        // Handle text input
        handleTextInput(ws, message.text);
      } else if (message.type === 'status') {
        // Health check
        ws.send(JSON.stringify({ type: 'status', alive: true }));
      }
    } catch (error) {
      console.error('WebSocket message error:', error);
      ws.send(JSON.stringify({ type: 'error', message: error.message }));
    }
  });
  
  ws.on('close', () => {
    console.log('✗ Client disconnected');
  });
});

// Handle voice input (audio → STT → LLM → TTS → audio response)
async function handleVoiceInput(ws, audioBuffer) {
  console.log('🎙️ Processing voice input...');
  
  try {
    // 1. Speech-to-Text
    const text = await sttHandler.transcribe(audioBuffer);
    ws.send(JSON.stringify({ type: 'status', message: `Heard: "${text}"` }));
    
    // 2. LLM Processing
    const context = await integrations.getContext(); // email, calendar, etc.
    const response = await llmHandler.process(text, context);
    
    // 3. Text-to-Speech
    const audioResponse = await ttsHandler.synthesize(response);
    
    // 4. Send back to client
    ws.send(JSON.stringify({ 
      type: 'audio', 
      audio: audioResponse.toString('base64'),
      text: response 
    }));
    
    console.log('✓ Voice input processed');
  } catch (error) {
    console.error('Voice input error:', error);
    ws.send(JSON.stringify({ type: 'error', message: error.message }));
  }
}

// Handle text input (text → LLM → TTS → audio)
async function handleTextInput(ws, text) {
  console.log(`📝 Processing text: "${text}"`);
  
  try {
    const context = await integrations.getContext();
    const response = await llmHandler.process(text, context);
    const audioResponse = await ttsHandler.synthesize(response);
    
    ws.send(JSON.stringify({ 
      type: 'audio', 
      audio: audioResponse.toString('base64'),
      text: response 
    }));
    
    console.log('✓ Text processed');
  } catch (error) {
    console.error('Text input error:', error);
    ws.send(JSON.stringify({ type: 'error', message: error.message }));
  }
}

// HTTP Routes
app.get('/health', (req, res) => {
  res.json({ status: 'alive', timestamp: new Date() });
});

app.post('/task', async (req, res) => {
  try {
    const task = req.body;
    const result = await taskQueue.enqueue(task);
    res.json({ success: true, taskId: result.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/context', async (req, res) => {
  try {
    const context = await integrations.getContext();
    res.json(context);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 JARVIS listening on port ${PORT}`);
  console.log(`📡 WebSocket: ws://localhost:${PORT}`);
});

module.exports = { app, server, wss };
