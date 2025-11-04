import React, { useState, useEffect } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Import your actual Firebase config
import firebaseConfig from './firebaseConfig.js';

// --- Firebase Initialization ---
let app, db, auth;
if (Object.keys(firebaseConfig).length > 0 && getApps().length === 0) {
  app = initializeApp(firebaseConfig);
  db = getFirestore(app);
  auth = getAuth(app);
}

// --- Type Definitions ---
type Role = 'teacher' | 'student' | 'admin' | 'unauthorized' | null;

// --- SVG Icons ---
const PlusIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

const XIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M18 6L6 18M6 6l12 12" />
  </svg>
);

const CheckIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

// --- Mock Data ---
const mockStudentWeaknesses = [
  'Algebraic manipulation (35% accuracy on last test)',
  'Historical dates and timelines (needs review of 19th-century events)',
  'Essay structuring (difficulty with thesis development)',
];

const mockCourseData = [
  { id: 'math101', name: 'Mathematics 101 - Algebra' },
  { id: 'hist205', name: 'World History - 19th Century' },
  { id: 'eng301', name: 'English Literature and Composition' },
];

// --- Components ---
const LoadingScreen: React.FC = () => (
  <div className="flex items-center justify-center min-h-screen bg-gray-50">
    <div className="text-center p-8 bg-white rounded-xl shadow-2xl">
      <div className="w-16 h-16 border-4 border-t-4 border-blue-500 border-opacity-25 rounded-full animate-spin mx-auto mb-4"></div>
      <p className="text-xl font-semibold text-gray-700">Initializing SMS-AI...</p>
      <p className="text-sm text-gray-500 mt-1">Establishing secure connection and retrieving user role.</p>
    </div>
  </div>
);

const UnauthorizedScreen: React.FC = () => (
  <div className="flex items-center justify-center min-h-screen bg-red-50">
    <div className="text-center p-8 bg-white rounded-xl shadow-2xl border-4 border-red-400">
      <h1 className="text-3xl font-bold text-red-600 mb-4">Access Denied</h1>
      <p className="text-lg text-gray-700">You do not have the required role to access this system.</p>
    </div>
  </div>
);

// --- Assignment Modal ---
interface AssignmentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AssignmentCreationModal: React.FC<AssignmentModalProps> = ({ isOpen, onClose }) => {
  const [assignment, setAssignment] = useState({
    title: '',
    courseId: '',
    dueDate: '',
    description: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showInsights, setShowInsights] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setAssignment(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    console.log('Assignment Submitted:', assignment);

    setTimeout(() => {
      setIsSubmitting(false);
      onClose();
      alert('Assignment created successfully! (Simulated Save)');
    }, 1500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="p-6 border-b flex justify-between items-center sticky top-0 bg-white z-10">
          <h2 className="text-2xl font-bold text-gray-800">Create New Assignment</h2>
          <button onClick={onClose} className="p-2 rounded-full text-gray-500 hover:bg-gray-100 transition duration-150">
            <XIcon className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 grid md:grid-cols-3 gap-6">
          <div className={`md:col-span-2 ${showInsights ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="courseId" className="block text-sm font-medium text-gray-700 mb-1">Course</label>
                <select id="courseId" name="courseId" value={assignment.courseId} onChange={handleChange} required className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-3 border">
                  <option value="">Select Course</option>
                  {mockCourseData.map(course => (
                    <option key={course.id} value={course.id}>{course.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">Assignment Title</label>
                <input type="text" id="title" name="title" value={assignment.title} onChange={handleChange} required className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-3 border" placeholder="e.g., Chapter 5 Quiz: Quadratic Equations" />
              </div>

              <div>
                <label htmlFor="dueDate" className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                <input type="date" id="dueDate" name="dueDate" value={assignment.dueDate} onChange={handleChange} required className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-3 border" />
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">Description / Instructions</label>
                <textarea id="description" name="description" rows={4} value={assignment.description} onChange={handleChange} required className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-3 border resize-y" placeholder="Provide detailed instructions for the students." />
              </div>
            </form>
          </div>

          <div className="md:col-span-1 bg-indigo-50 p-4 rounded-xl shadow-inner border border-indigo-200 h-fit">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-lg font-semibold text-indigo-700">AI-Driven Personalized Insights</h3>
              <button onClick={() => setShowInsights(!showInsights)} className="text-indigo-600 hover:text-indigo-800 text-sm font-medium focus:outline-none">
                {showInsights ? 'Hide Insights' : 'Show Insights'}
              </button>
            </div>
            
            {showInsights ? (
              <div className="space-y-3">
                <p className="text-sm text-gray-600 mb-2">Based on recent performance data (simulated), here are common student weaknesses:</p>
                <ul className="space-y-2 text-sm text-gray-800">
                  {mockStudentWeaknesses.map((weakness, index) => (
                    <li key={index} className="flex items-start bg-white p-3 rounded-lg shadow-sm border border-indigo-100">
                      <span className="text-indigo-500 mr-2 min-w-[20px] pt-[2px] font-bold">●</span>
                      {weakness}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-sm text-gray-500">Click "Show Insights" to view AI-generated student weakness reports.</p>
              </div>
            )}
          </div>
        </div>

        <div className="p-6 border-t bg-gray-50 flex justify-end sticky bottom-0 z-10 rounded-b-xl">
          <button onClick={onClose} type="button" className="px-6 py-3 mr-3 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 transition duration-150 shadow-sm">Cancel</button>
          <button onClick={handleSubmit} type="submit" disabled={isSubmitting || !assignment.courseId} className={`px-6 py-3 text-white font-semibold rounded-lg shadow-md transition duration-150 flex items-center ${isSubmitting ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2'}`}>
            {isSubmitting ? (<>Creating...</>) : (<>Create Assignment</>)}
          </button>
        </div>
      </div>
    </div>
  );
};

// --- Teacher Dashboard ---
const TeacherDashboard: React.FC<{ userId: string | null }> = ({ userId }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Teacher Dashboard</h1>
          <button onClick={() => setIsModalOpen(true)} className="flex items-center bg-indigo-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-indigo-700 transition duration-150 shadow-lg">
            <PlusIcon className="w-5 h-5 mr-2" />
            New Assignment
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="border-4 border-dashed border-gray-200 rounded-lg h-96 flex items-center justify-center">
            <p className="text-gray-500 text-lg">Welcome Teacher ({userId}). Your assignments will appear here.</p>
          </div>
        </div>
      </main>

      <AssignmentCreationModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
};

// --- Student Dashboard ---
const StudentDashboard: React.FC<{ userId: string | null }> = ({ userId }) => {
  return (
    <div className="min-h-screen bg-green-50">
      <header className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-gray-900">Student Dashboard</h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="border-4 border-dashed border-gray-200 rounded-lg h-96 flex items-center justify-center">
            <p className="text-gray-500 text-lg">Welcome Student ({userId}). Your assignments will appear here.</p>
          </div>
        </div>
      </main>
    </div>
  );
};

// --- Main App Component ---
export default function App() {
  const [userRole, setUserRole] = useState<Role>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!auth) {
      setIsLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUserId(user.uid);
        
        // For demo purposes - auto-assign teacher role
        setUserRole('teacher');
        setIsLoading(false);
        
      } else {
        // Sign in anonymously for demo
        try {
          await signInAnonymously(auth);
        } catch (error) {
          console.error("Authentication failed:", error);
          setIsLoading(false);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  if (isLoading) {
    return <LoadingScreen />;
  }

  // Role-based routing
  switch (userRole) {
    case 'teacher':
      return <TeacherDashboard userId={userId} />;
    case 'student':
      return <StudentDashboard userId={userId} />;
    case 'unauthorized':
      return <UnauthorizedScreen />;
    default:
      // Default to teacher for demo
      return <TeacherDashboard userId={userId} />;
  }
}