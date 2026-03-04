/**
 * Text-to-Speech Module
 * Converts text to audio using ElevenLabs or Google Cloud TTS
 */

const axios = require('axios');

// Choose TTS backend
const USE_ELEVENLABS = process.env.ELEVENLABS_API_KEY ? true : false;
const USE_GOOGLE = process.env.GOOGLE_API_KEY && !USE_ELEVENLABS;

async function synthesize(text) {
  try {
    if (USE_ELEVENLABS) {
      return await synthesizeElevenLabs(text);
    } else if (USE_GOOGLE) {
      return await synthesizeGoogle(text);
    } else {
      throw new Error('No TTS provider configured. Set ELEVENLABS_API_KEY or GOOGLE_API_KEY');
    }
  } catch (error) {
    console.error('TTS error:', error);
    throw error;
  }
}

async function synthesizeElevenLabs(text) {
  const VOICE_ID = 'EXAVITQu4vr4xnSDxMaL'; // Default voice
  const API_KEY = process.env.ELEVENLABS_API_KEY;
  
  const response = await axios.post(
    `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
    {
      text: text,
      model_id: 'eleven_monolingual_v1',
      voice_settings: {
        stability: 0.5,
        similarity_boost: 0.75
      }
    },
    {
      headers: {
        'xi-api-key': API_KEY,
        'Content-Type': 'application/json'
      },
      responseType: 'arraybuffer'
    }
  );
  
  console.log(`🔊 TTS: synthesized ${text.length} chars (ElevenLabs)`);
  return Buffer.from(response.data);
}

async function synthesizeGoogle(text) {
  const API_KEY = process.env.GOOGLE_API_KEY;
  
  const response = await axios.post(
    `https://texttospeech.googleapis.com/v1/text:synthesize?key=${API_KEY}`,
    {
      input: { text: text },
      voice: {
        languageCode: 'en-US',
        name: 'en-US-Neural2-C'
      },
      audioConfig: {
        audioEncoding: 'MP3'
      }
    }
  );
  
  if (response.data.audioContent) {
    console.log(`🔊 TTS: synthesized ${text.length} chars (Google)`);
    return Buffer.from(response.data.audioContent, 'base64');
  }
  
  throw new Error('No audio content in TTS response');
}

module.exports = { synthesize };
