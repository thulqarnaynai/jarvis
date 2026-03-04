/**
 * Speech-to-Text Module
 * Converts audio to text using Google Cloud Speech API (free tier)
 */

const axios = require('axios');
const fs = require('fs');

// Google Cloud Speech-to-Text API
const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY;

async function transcribe(audioBuffer) {
  if (!GOOGLE_API_KEY) {
    throw new Error('GOOGLE_API_KEY not set in environment');
  }
  
  try {
    // Convert audio buffer to base64
    const base64Audio = audioBuffer.toString('base64');
    
    // Google Cloud Speech-to-Text API call
    const response = await axios.post(
      `https://speech.googleapis.com/v1/speech:recognize?key=${GOOGLE_API_KEY}`,
      {
        config: {
          encoding: 'LINEAR16',
          sampleRateHertz: 16000,
          languageCode: 'en-US',
          model: 'default',
          useEnhanced: true
        },
        audio: {
          content: base64Audio
        }
      }
    );
    
    // Extract text from response
    if (response.data.results && response.data.results.length > 0) {
      const transcript = response.data.results
        .map(r => r.alternatives[0].transcript)
        .join(' ');
      
      console.log(`📝 Transcribed: "${transcript}"`);
      return transcript;
    }
    
    throw new Error('No speech recognized');
  } catch (error) {
    console.error('STT error:', error.message);
    throw error;
  }
}

module.exports = { transcribe };
