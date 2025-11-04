import 'dotenv/config'; // <<-- THIS IS THE CRITICAL FIX for ES Modules!

import express from 'express';
import { GoogleGenAI } from '@google/genai';
import admin from 'firebase-admin';
import cors from 'cors'; // <--- NEW IMPORT

// --- Environment Variable Setup ---
// The private key must be correctly formatted to work with process.env
// The raw key from the JSON file uses '\n' characters, which must be replaced
// with actual newlines or the key must be stored without surrounding quotes in .env.
// We'll use a safer method here to handle the key which is split into two environment variables.

const PORT = process.env.PORT || 3001;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// Ensure keys are present
if (!GEMINI_API_KEY) {
    console.error('CRITICAL: GEMINI_API_KEY not found in environment variables.');
    process.exit(1);
}

// Configure Firebase Admin SDK
// We must reconstruct the private key from the environment variables to ensure it is handled correctly.
let serviceAccount;
try {
    const firebasePrivateKey = process.env.FIREBASE_PRIVATE_KEY;
    const firebaseClientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const firebaseProjectId = process.env.FIREBASE_PROJECT_ID;

    if (!firebasePrivateKey || !firebaseClientEmail || !firebaseProjectId) {
        throw new Error('Missing one or more critical Firebase environment variables.');
    }

    // Replace literal '\n' characters in the key string with actual newlines
    const correctedPrivateKey = firebasePrivateKey.replace(/\\n/g, '\n');

    serviceAccount = {
        type: 'service_account',
        project_id: firebaseProjectId,
        private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID || 'not-required-for-basic-auth',
        private_key: correctedPrivateKey,
        client_email: firebaseClientEmail,
        client_id: process.env.FIREBASE_CLIENT_ID || 'not-required-for-basic-auth',
        auth_uri: 'https://accounts.google.com/o/oauth2/auth',
        token_uri: 'https://oauth2.googleapis.com/token',
        auth_provider_x509_cert_url: 'https://www.googleapis.com/oauth2/v1/certs',
        client_x509_cert_url: `https://www.googleapis.com/robot/v1/metadata/x509/${encodeURIComponent(firebaseClientEmail)}`,
    };

    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    });
    console.log('✅ Firebase Admin SDK initialized successfully using environment variables (ESM).');
} catch (error) {
    // If initialization fails, the server must not start.
    console.error('❌ CRITICAL: Firebase Admin SDK initialization failed.');
    console.error('Full Error Details:', error.message);
    process.exit(1); // Exit the process if Firebase initialization fails
}

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
console.log('✅ GEMINI_API_KEY loaded.');

const app = express();

// --- CORS Configuration (The Fix!) ---
// This allows requests from your frontend HTML file running on your local machine.
app.use(cors()); 
// --- END CORS FIX ---

app.use(express.json());

// Simple Health Check Endpoint
app.get('/', (req, res) => {
    res.status(200).send('SMS-AI Backend is running.');
});

// API Endpoint for AI Generation
app.post('/generate', async (req, res) => {
    const { prompt } = req.body;

    if (!prompt) {
        return res.status(400).json({ error: 'Prompt is required.' });
    }

    // System instruction to define the AI's persona and role
    const systemInstruction = "You are a friendly and knowledgeable AI assistant for a school management system (SMS). Your primary goal is to provide concise, helpful, and education-focused responses. Answer questions about curriculum, school policy, scheduling, and general educational topics. Maintain a professional, encouraging, and supportive tone, suitable for interacting with teachers, parents, or students.";

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            config: {
                systemInstruction: systemInstruction,
            },
        });

        const generatedText = response.text.trim();

        res.json({
            response: generatedText,
            model: 'gemini-2.5-flash'
        });

    } catch (error) {
        console.error('Gemini API Error:', error);
        res.status(500).json({ error: 'Failed to generate content from AI.', details: error.message });
    }
});

// Start Server
app.listen(PORT, () => {
    console.log(`SMS-AI Backend listening on http://localhost:${PORT}`);
});
