// Firebase Configuration for AI School Management System Frontend

import { initializeApp } from "firebase/app";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAfpTExYTfXMk4YvdimIFIll4d0nkVuAI8",
  authDomain: "sms-ai-9468c.firebaseapp.com",
  projectId: "sms-ai-9468c",
  storageBucket: "sms-ai-9468c.firebasestorage.app",
  messagingSenderId: "1046069998019",
  appId: "1:1046069998019:web:e092649c513b14cf748d76",
  measurementId: "G-8NLBG2M5VJ"
};

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Export the initialized app instance for use in AuthContext.tsx
export default app;
