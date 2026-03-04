/**
 * JARVIS Frontend Client
 * WebSocket communication, audio I/O, UI management
 */

class JarvisClient {
  constructor() {
    this.ws = null;
    this.mediaRecorder = null;
    this.audioChunks = [];
    this.isListening = false;
    this.recognition = null;
    
    this.init();
  }
  
  init() {
    this.setupWebSocket();
    this.setupAudioRecording();
    this.setupEventListeners();
    
    // Log debug info
    this.log('JARVIS initialized');
  }
  
  setupWebSocket() {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}`;
    
    this.ws = new WebSocket(wsUrl);
    
    this.ws.onopen = () => {
      this.updateStatus('Connected', 'connected');
      this.log('WebSocket connected');
    };
    
    this.ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      this.handleServerMessage(message);
    };
    
    this.ws.onerror = (error) => {
      this.updateStatus('Error', 'disconnected');
      this.log('WebSocket error: ' + error);
    };
    
    this.ws.onclose = () => {
      this.updateStatus('Disconnected', 'disconnected');
      this.log('WebSocket disconnected. Reconnecting in 3s...');
      setTimeout(() => this.setupWebSocket(), 3000);
    };
  }
  
  setupAudioRecording() {
    // Use Web Speech API if available
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.interimResults = false;
      this.recognition.language = 'en-US';
      
      this.recognition.onstart = () => {
        document.getElementById('micButton').classList.add('listening');
        this.updateStatus('Listening...', 'connected');
      };
      
      this.recognition.onresult = (event) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        
        this.handleUserInput(transcript, 'voice');
      };
      
      this.recognition.onerror = (event) => {
        this.log('Speech recognition error: ' + event.error);
        this.updateStatus('Ready', 'connected');
      };
      
      this.recognition.onend = () => {
        document.getElementById('micButton').classList.remove('listening');
        this.updateStatus('Ready', 'connected');
      };
    } else {
      this.log('Speech Recognition not available');
    }
  }
  
  setupEventListeners() {
    // Mic button
    document.getElementById('micButton').addEventListener('click', () => {
      this.toggleMicrophone();
    });
    
    // Text input
    document.getElementById('textInput').addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        this.sendText();
      }
    });
    
    // Send button
    document.getElementById('sendButton').addEventListener('click', () => {
      this.sendText();
    });
  }
  
  toggleMicrophone() {
    if (this.isListening) {
      this.recognition?.stop();
      this.isListening = false;
    } else {
      if (this.recognition) {
        this.recognition.start();
        this.isListening = true;
      } else {
        this.log('Speech recognition not available');
      }
    }
  }
  
  sendText() {
    const input = document.getElementById('textInput');
    const text = input.value.trim();
    
    if (!text) return;
    
    this.handleUserInput(text, 'text');
    input.value = '';
  }
  
  handleUserInput(text, source) {
    // Display user message
    this.addMessage(text, 'user');
    
    // Update status
    this.updateStatus('Processing...', 'connected');
    
    // Send to server
    if (this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        type: 'text',
        text: text,
        source: source
      }));
    } else {
      this.log('WebSocket not connected');
      this.updateStatus('Reconnecting...', 'disconnected');
    }
  }
  
  handleServerMessage(message) {
    switch (message.type) {
      case 'status':
        this.updateStatus(message.message, 'connected');
        this.log('Server: ' + message.message);
        break;
      
      case 'audio':
        this.addMessage(message.text, 'assistant');
        this.playAudio(message.audio);
        break;
      
      case 'error':
        this.addMessage('Error: ' + message.message, 'assistant');
        this.updateStatus('Error', 'connected');
        break;
      
      default:
        this.log('Unknown message type: ' + message.type);
    }
  }
  
  playAudio(base64Audio) {
    try {
      const binaryString = atob(base64Audio);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      
      const audioBlob = new Blob([bytes], { type: 'audio/mp3' });
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      audio.play();
      
      audio.onended = () => {
        this.updateStatus('Ready', 'connected');
      };
    } catch (error) {
      this.log('Audio playback error: ' + error);
    }
  }
  
  addMessage(text, sender) {
    const messagesDiv = document.getElementById('messages');
    const messageEl = document.createElement('div');
    messageEl.className = `message ${sender}`;
    
    const textEl = document.createElement('div');
    textEl.className = 'message-text';
    textEl.textContent = text;
    
    messageEl.appendChild(textEl);
    messagesDiv.appendChild(messageEl);
    
    // Scroll to bottom
    messagesDiv.parentElement.scrollTop = messagesDiv.parentElement.scrollHeight;
  }
  
  updateStatus(text, status) {
    document.getElementById('statusText').textContent = text;
    const dot = document.querySelector('.status-dot');
    dot.className = `status-dot ${status}`;
  }
  
  log(message) {
    const debugDiv = document.getElementById('debugInfo');
    const timestamp = new Date().toLocaleTimeString();
    debugDiv.textContent += `[${timestamp}] ${message}\n`;
    debugDiv.scrollTop = debugDiv.scrollHeight;
  }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new JarvisClient();
});
