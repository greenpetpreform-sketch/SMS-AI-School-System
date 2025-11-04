import * as admin from 'firebase-admin';
import { readFile } from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

// Helper for ESM path resolution (equivalent to CommonJS __dirname)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// --- 1. Initialization (Now async to read service account key) ---
async function initializeAdmin() {
    try {
        // Check both existence and length for maximum compatibility
        if (!admin.apps || !admin.apps.length) { 
            
            // --- CRITICAL: Service Account Setup ---
            const serviceAccountPath = path.join(__dirname, 'service-account-key.json');
            
            let serviceAccount;
            try {
                // Read the Service Account JSON file content asynchronously
                const data = await readFile(serviceAccountPath, 'utf8');
                serviceAccount = JSON.parse(data);
            } catch (readError) {
                console.error('================================================================');
                console.error('❌ FATAL ERROR: Firebase Service Account Key Not Found!');
                console.error('----------------------------------------------------------------');
                console.error(`ACTION REQUIRED: Please download your Firebase Service Account JSON file.`);
                console.error(`1. Go to your Firebase Console > Project Settings > Users and permissions > Service accounts tab.`);
                console.error(`2. Click "Generate new private key" and save the JSON file.`);
                console.error(`3. Place the file inside your 'backend' folder.`);
                console.error(`4. RENAME the file to: service-account-key.json`);
                console.error('================================================================');
                process.exit(1);
            }

            admin.initializeApp({
                credential: admin.credential.cert(serviceAccount)
            });
            console.log('✅ Firebase Admin SDK initialized successfully using Service Account Key.');
        }
        return admin.firestore();
    } catch (error) {
        // Handle case where app is already initialized, or a real error
        if (!error.message.includes('already exists')) {
            console.error('❌ Error during Firebase Admin SDK initialization (Post-Key Load):', error.message);
            process.exit(1);
        }
        return admin.firestore();
    }
}

// --- 2. Main Seeding Logic ---
async function seedLessons() {
    // Await the asynchronous initialization step
    const db = await initializeAdmin();
    
    // Construct the path to the lessons-data.json file, assuming it's in the same directory.
    const lessonsFilePath = path.join(__dirname, 'lessons-data.json');
    
    let lessonData;
    
    try {
        // Read the JSON file content asynchronously
        const data = await readFile(lessonsFilePath, 'utf8');
        lessonData = JSON.parse(data);
        console.log(`🔍 Found ${lessonData.length} lessons to seed.`);
    } catch (error) {
        console.error(`❌ Error reading lessons-data.json from: ${lessonsFilePath}. Please ensure the file exists and is valid JSON.`, error.message);
        process.exit(1);
    }

    if (!Array.isArray(lessonData) || lessonData.length === 0) {
        console.warn('⚠️ Lesson data is empty or not an array. Skipping seeding.');
        return;
    }

    // Use a specific collection name for the lessons
    const lessonsCollection = db.collection('lessons');

    // Start a batched write for efficiency
    let batch = db.batch();
    let count = 0;

    console.log('⏳ Starting batch write...');

    for (const lesson of lessonData) {
        // Create a new document reference with an auto-generated ID
        const docRef = lessonsCollection.doc(); 
        
        // Add the operation to the batch, including server timestamps
        batch.set(docRef, {
            ...lesson,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });
        
        count++;

        // Commit and start a new batch if the Firestore limit (500 operations) is approached
        if (count % 499 === 0) {
            await batch.commit();
            console.log(`📝 Committed ${count} lessons so far.`);
            batch = db.batch();
        }
    }

    try {
        // Commit any remaining operations in the final batch
        await batch.commit();
        console.log(`✅ Successfully seeded a total of ${count} lessons into the 'lessons' collection.`);
    } catch (error) {
        console.error('❌ Error committing final batch to Firestore:', error.message);
        process.exit(1);
    }
}

// Execute the main function
seedLessons();
