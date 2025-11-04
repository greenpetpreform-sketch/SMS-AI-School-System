import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from 'firebase/auth';
import { 
    getFirestore, collection, doc, query, onSnapshot, 
    setDoc, updateDoc, serverTimestamp, arrayUnion, 
    getDoc 
} from 'firebase/firestore';
import { BookOpen, Zap, User, RefreshCw, AlertTriangle, CheckCircle, Loader } from 'lucide-react';

// --- Global Context Variables ---
const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : {};
const initialAuthToken = typeof __initial_auth_token !== 'undefined' ? __initial_auth_token : null;

// --- Firebase Initialization ---
let app, db, auth;
if (Object.keys(firebaseConfig).length > 0) {
    app = initializeApp(firebaseConfig);
    db = getFirestore(app);
    auth = getAuth(app);
}

// --- Component Definition ---

// Utility component for showing the status message
const StatusMessage = ({ status, isError }) => (
    <div className={`p-4 rounded-lg text-sm mb-6 ${isError ? 'bg-red-100 text-red-800 border border-red-300' : 'bg-green-100 text-green-800 border border-green-300'}`}>
        {isError ? <AlertTriangle className="inline w-4 h-4 mr-2" /> : <CheckCircle className="inline w-4 h-4 mr-2" />}
        <span className="font-semibold">Status:</span> {status}
    </div>
);

// Main Application Component
export default function App() {
    // State for Firebase and User
    const [userId, setUserId] = useState(null);
    const [status, setStatus] = useState("Initializing Firebase and authenticating...");
    const [isError, setIsError] = useState(false);
    
    // State for Application Data
    const [lessons, setLessons] = useState([]);
    const [selectedLessonId, setSelectedLessonId] = useState(null);
    const [aiSummary, setAiSummary] = useState(null);
    const [isLoadingSummary, setIsLoadingSummary] = useState(false);

    // --- Authentication and Initialization Effect ---
    useEffect(() => {
        if (!auth) return;

        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                setUserId(user.uid);
                setStatus("Authentication successful.");
                setIsError(false);
            } else {
                try {
                    // Sign in using the custom token if available, otherwise sign in anonymously
                    if (initialAuthToken) {
                        await signInWithCustomToken(auth, initialAuthToken);
                    } else {
                        await signInAnonymously(auth);
                    }
                    // The onAuthStateChanged listener above will handle setting the userId
                } catch (error) {
                    console.error("Authentication failed:", error);
                    setUserId('anonymous-failed');
                    setStatus(`Authentication failed. Details: ${error.message}`);
                    setIsError(true);
                }
            }
        });

        return () => unsubscribe();
    }, []);

    // --- Firestore Data Fetching Effect (Lessons) ---
    useEffect(() => {
        if (!db || !userId || userId.includes('failed')) return;

        // Path: /artifacts/{appId}/public/data/lessons (Collection)
        // This path is defined by: collection(doc(collection(db, 'artifacts', appId), 'public', 'data'), 'lessons')
        try {
            // Fix: Constructing the public data path correctly (collection inside a document)
            const publicDataDocRef = doc(db, 'artifacts', appId, 'public', 'data');
            const lessonsCollectionRef = collection(publicDataDocRef, 'lessons');

            const q = query(lessonsCollectionRef);

            const unsubscribe = onSnapshot(q, 
                (snapshot) => {
                    const loadedLessons = snapshot.docs.map(doc => ({
                        id: doc.id,
                        ...doc.data()
                    }));
                    
                    setLessons(loadedLessons);
                    setStatus(`Loaded ${loadedLessons.length} lessons.`);
                    setIsError(false);

                    // If a lesson was selected, try to keep it selected
                    if (selectedLessonId) {
                        const existingLesson = loadedLessons.find(l => l.id === selectedLessonId);
                        if (!existingLesson) setSelectedLessonId(null);
                    } else if (loadedLessons.length > 0) {
                        setSelectedLessonId(loadedLessons[0].id); // Select first lesson by default
                    }
                }, 
                (error) => {
                    console.error("Error fetching lessons:", error);
                    setStatus(`Error: Permission Denied. Please review your Firestore Security Rules. Details: ${error.message}`);
                    setIsError(true);
                }
            );

            return () => unsubscribe();
        } catch (error) {
            console.error("Error setting up lesson listener:", error);
            setStatus(`Initialization Error: Could not set up Firestore listener. Details: ${error.message}`);
            setIsError(true);
        }
    }, [db, userId]); 

    // --- Firestore Data Fetching Effect (AI Summary) ---
    const fetchAiSummary = useCallback(async (lessonId) => {
        if (!db || !userId || userId.includes('failed') || !lessonId) return;

        // Path: /artifacts/{appId}/public/data/lessons/{lessonId} (Document)
        const publicDataDocRef = doc(db, 'artifacts', appId, 'public', 'data');
        const lessonDocRef = doc(collection(publicDataDocRef, 'lessons'), lessonId);
        
        const unsubscribe = onSnapshot(lessonDocRef, 
            (docSnapshot) => {
                if (docSnapshot.exists()) {
                    setAiSummary(docSnapshot.data().aiSummary || null);
                } else {
                    setAiSummary(null);
                }
            }, 
            (error) => {
                console.error("Error fetching AI summary:", error);
                // We don't change the main status here, as the lesson list status is more critical
            }
        );

        return () => unsubscribe();
    }, [db, userId]);

    useEffect(() => {
        let unsubscribe;
        if (selectedLessonId) {
            unsubscribe = fetchAiSummary(selectedLessonId);
        }
        return () => {
            if (unsubscribe) unsubscribe();
        };
    }, [selectedLessonId, fetchAiSummary]);


    // --- Handlers ---
    const selectedLesson = useMemo(() => {
        return lessons.find(l => l.id === selectedLessonId);
    }, [lessons, selectedLessonId]);

    const handleGenerateSummary = async () => {
        if (!selectedLesson || isLoadingSummary) return;

        setIsLoadingSummary(true);
        setStatus(`Generating summary for "${selectedLesson.title}"...`);
        setIsError(false);

        try {
            // Step 1: Prepare the content for the LLM
            const prompt = `You are an expert educational AI assistant. Summarize the following lesson content into a concise, easy-to-read, 3-point summary. Focus on the main concepts and key takeaways.

Lesson Title: ${selectedLesson.title}
Lesson Content:
---
${selectedLesson.content}
---`;

            // Step 2: API Call Payload
            const payload = {
                contents: [{ parts: [{ text: prompt }] }],
                systemInstruction: {
                    parts: [{ text: "You are an expert educational AI assistant who provides concise, accurate, and easy-to-understand 3-point summaries of academic material." }]
                },
            };
            
            const apiKey = ""; 
            const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;

            // Step 3: Fetch with Exponential Backoff
            let response, result;
            const maxRetries = 3;
            for (let i = 0; i < maxRetries; i++) {
                response = await fetch(apiUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                if (response.ok) {
                    result = await response.json();
                    break;
                }

                if (i < maxRetries - 1) {
                    await new Promise(resolve => setTimeout(resolve, Math.pow(2, i) * 1000));
                } else {
                    throw new Error(`Failed to fetch AI content after ${maxRetries} attempts.`);
                }
            }

            const generatedText = result?.candidates?.[0]?.content?.parts?.[0]?.text || "AI failed to generate a summary.";

            // Step 4: Save the generated summary back to Firestore
            if (db && selectedLessonId) {
                const publicDataDocRef = doc(db, 'artifacts', appId, 'public', 'data');
                const lessonDocRef = doc(collection(publicDataDocRef, 'lessons'), selectedLessonId);
                
                await updateDoc(lessonDocRef, {
                    aiSummary: generatedText,
                    lastUpdated: serverTimestamp()
                });

                setStatus(`Successfully generated and saved summary for "${selectedLesson.title}".`);
            } else {
                 setStatus("AI generated content, but Firestore DB was not ready to save it.");
                 console.log("Generated Content (Not Saved):", generatedText);
            }

        } catch (error) {
            console.error("Error during summary generation:", error);
            setStatus(`Generation Error: Failed to generate or save summary. Details: ${error.message}`);
            setIsError(true);
        } finally {
            setIsLoadingSummary(false);
        }
    };


    // --- Render Logic ---
    const buttonText = isLoadingSummary ? (
        <><Loader className="w-4 h-4 mr-2 animate-spin" /> Generating...</>
    ) : aiSummary ? (
        <><RefreshCw className="w-4 h-4 mr-2" /> Regenerate AI Summary</>
    ) : (
        <><Zap className="w-4 h-4 mr-2" /> Generate AI Summary Now</>
    );
    
    const summaryDisplay = aiSummary ? (
        <div className="bg-white p-6 rounded-lg shadow-lg border border-blue-200">
            <h3 className="text-xl font-bold mb-3 text-blue-800 flex items-center">
                <Zap className="w-5 h-5 mr-2 text-blue-500" /> AI Generated Summary
            </h3>
            <div className="prose max-w-none text-gray-700 whitespace-pre-wrap">
                {aiSummary}
            </div>
        </div>
    ) : (
        <div className="text-center p-10 text-gray-500 bg-white rounded-lg border border-dashed border-gray-300">
            <BookOpen className="w-8 h-8 mx-auto mb-2" />
            <p>Select a lesson from the left sidebar to view or generate its AI summary.</p>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 p-6 font-sans">
            <div className="max-w-7xl mx-auto">
                <header className="mb-8">
                    <h1 className="text-3xl font-extrabold text-gray-900 flex items-center">
                        <User className="w-7 h-7 mr-3 text-indigo-600" />
                        AI Lesson Dashboard
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">User ID: <span className="font-mono text-xs bg-gray-200 p-1 rounded">{userId || 'Authenticating...'}</span></p>
                </header>

                <StatusMessage status={status} isError={isError} />

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* --- Sidebar: Lesson List --- */}
                    <div className="lg:col-span-1">
                        <div className="bg-white p-6 rounded-lg shadow-xl border border-gray-100">
                            <h2 className="text-xl font-semibold mb-4 text-gray-800">
                                <BookOpen className="inline w-5 h-5 mr-2 text-indigo-500" />
                                Available Lessons ({lessons.length})
                            </h2>
                            <div className="h-96 overflow-y-auto space-y-2 pr-2">
                                {lessons.length > 0 ? (
                                    lessons.map(lesson => (
                                        <button
                                            key={lesson.id}
                                            onClick={() => {
                                                setSelectedLessonId(lesson.id);
                                                setAiSummary(null); // Clear summary while new one loads
                                            }}
                                            className={`w-full text-left p-3 rounded-lg transition duration-200 ease-in-out ${
                                                selectedLessonId === lesson.id
                                                    ? 'bg-indigo-600 text-white shadow-md font-bold'
                                                    : 'bg-gray-100 text-gray-800 hover:bg-indigo-50 hover:text-indigo-600'
                                            }`}
                                        >
                                            {lesson.title || 'Untitled Lesson'}
                                        </button>
                                    ))
                                ) : (
                                    <p className="text-gray-500 text-sm italic">No lessons found. Check Firestore.</p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* --- Main Content: Lesson Detail & Summary --- */}
                    <div className="lg:col-span-2">
                        <div className="space-y-8">
                            
                            {selectedLesson ? (
                                <div className="bg-white p-6 rounded-lg shadow-xl border border-gray-100">
                                    <h2 className="text-2xl font-bold mb-4 text-gray-900">{selectedLesson.title}</h2>
                                    
                                    <div className="mb-6 p-4 bg-gray-50 border-l-4 border-indigo-400 text-gray-700 rounded-r-lg shadow-inner">
                                        <p className="font-semibold mb-2 text-indigo-600">Lesson Content:</p>
                                        <div className="prose max-w-none text-sm whitespace-pre-wrap h-40 overflow-y-auto">
                                            {selectedLesson.content}
                                        </div>
                                    </div>
                                    
                                    <button
                                        onClick={handleGenerateSummary}
                                        disabled={isLoadingSummary || isError || !selectedLesson}
                                        className={`w-full py-3 px-4 rounded-lg font-semibold transition duration-300 flex items-center justify-center ${
                                            isLoadingSummary
                                                ? 'bg-indigo-400 cursor-not-allowed'
                                                : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg disabled:bg-gray-400'
                                        }`}
                                    >
                                        {buttonText}
                                    </button>
                                </div>
                            ) : (
                                summaryDisplay
                            )}

                            {selectedLesson && (
                                <div className='mt-8'>
                                    {summaryDisplay}
                                </div>
                            )}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
