import React from 'react';
import { useAuth } from '../context/AuthContext';
import AssignmentManager from '../components/AssignmentManager'; // Ensure this path is correct

const TeacherDashboard: React.FC = () => {
  const { currentUser, logout, userRole } = useAuth(); // Added userRole for context

  // Safely handle state where user might not be defined during initial loading, 
  // though ProtectedRoute should handle this.
  if (!currentUser) return null; 

  return (
    <div className="p-8 space-y-6 max-w-6xl mx-auto bg-gray-50 min-h-screen">
      <header className="flex justify-between items-center pb-4 border-b-4 border-indigo-200">
        <h1 className="text-4xl font-extrabold text-indigo-700">
          Teacher Dashboard
        </h1>
        <div className="flex items-center space-x-4">
          <span className="text-md text-gray-600 font-medium">
            Signed in as: <span className="font-semibold text-indigo-600">{currentUser.email} ({userRole})</span>
          </span>
          <button
            onClick={logout}
            className="px-4 py-2 bg-red-600 text-white font-semibold rounded-xl shadow-lg hover:bg-red-700 transition duration-200"
          >
            Log Out
          </button>
        </div>
      </header>
      
      <section className="bg-white p-8 rounded-2xl shadow-2xl border border-gray-100 mt-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Module Card 1: Assignment Creation - Now implemented in AssignmentManager */}
          <div className="bg-indigo-50 p-6 rounded-xl shadow-md transition duration-300 hover:shadow-lg cursor-pointer hover:scale-[1.02] transform">
            <h3 className="font-bold text-xl text-indigo-800 mb-2">Manage Assignments</h3>
            <p className="text-sm text-indigo-600">Create, review, and manage all class homework.</p>
          </div>

          {/* Module Card 2: AI Assistant */}
          <div className="bg-green-50 p-6 rounded-xl shadow-md transition duration-300 hover:shadow-lg cursor-pointer hover:scale-[1.02] transform">
            <h3 className="font-bold text-xl text-green-800 mb-2">AI Lesson Planner</h3>
            <p className="text-sm text-green-600">Generate quizzes and personalized lesson plans instantly.</p>
          </div>

          {/* Module Card 3: Student Roster */}
          <div className="bg-yellow-50 p-6 rounded-xl shadow-md transition duration-300 hover:shadow-lg cursor-pointer hover:scale-[1.02] transform">
            <h3 className="font-bold text-xl text-yellow-800 mb-2">Student Profiles</h3>
            <p className="text-sm text-yellow-600">View student progress and communication history.</p>
          </div>
        </div>
      </section>
      
      {/* Integrating the Assignment Manager Component */}
      <AssignmentManager />
      
      <footer className="pt-6 text-center text-sm text-gray-500 border-t mt-8">
        AI School Management System &copy; {new Date().getFullYear()}
      </footer>
    </div>
  );
};

export default TeacherDashboard;
