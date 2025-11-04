import React, { useState } from 'react';
// import { ChevronDown, Plus, Send, X } from 'lucide-react'; // REMOVED LUCIDE-REACT IMPORT

// --- Custom SVG Icons (to replace lucide-react) ---
const IconPlus = (props: { size: number, className?: string }) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size} height={props.size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={props.className}><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>;
const IconSend = (props: { size: number, className?: string }) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size} height={props.size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={props.className}><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>;
const IconX = (props: { size: number, className?: string }) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size} height={props.size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={props.className}><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>;
const IconChevronDown = (props: { size: number, className?: string }) => <svg xmlns="http://www.w3.org/2000/svg" width={props.size} height={props.size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={props.className}><polyline points="6 9 12 15 18 9"></polyline></svg>;
// --- End Custom SVG Icons ---

// Define the structure for a new assignment
interface NewAssignment {
  title: string;
  description: string;
  dueDate: string;
  classId: string; // Placeholder for class selection
}

const AssignmentManager: React.FC = () => {
  const [isCreating, setIsCreating] = useState(false);
  const [newAssignment, setNewAssignment] = useState<NewAssignment>({
    title: '',
    description: '',
    dueDate: '',
    classId: '',
  });

  // Mock list of classes for the dropdown
  const mockClasses = [
    { id: 'math101', name: 'Math 101 - Algebra' },
    { id: 'sci202', name: 'Science 202 - Physics' },
    { id: 'hist300', name: 'History 300 - World Wars' },
  ];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setNewAssignment({
      ...newAssignment,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('New Assignment Submitted:', newAssignment);
    // In a future step, we will integrate Firestore logic here
    // alert('Assignment created successfully! (Check console for data)'); // Removed alert()
    console.log('Assignment created successfully!');
    setIsCreating(false); // Close the form
    setNewAssignment({ title: '', description: '', dueDate: '', classId: '' }); // Reset form
  };

  const formContent = (
    <div className="p-6 bg-white shadow-xl rounded-xl">
      <h3 className="text-xl font-semibold text-gray-800 border-b pb-3 mb-4 flex justify-between items-center">
        Create New Assignment
        <button 
          onClick={() => setIsCreating(false)} 
          className="p-1 rounded-full text-red-500 hover:bg-red-100 transition duration-150"
          aria-label="Close"
        >
          <IconX size={20} />
        </button>
      </h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title */}
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700">Assignment Title</label>
          <input
            type="text"
            id="title"
            name="title"
            value={newAssignment.title}
            onChange={handleChange}
            placeholder="e.g., Chapter 5 Review Questions"
            required
            className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-3 border"
          />
        </div>

        {/* Class Selector */}
        <div>
          <label htmlFor="classId" className="block text-sm font-medium text-gray-700">Assign to Class</label>
          <div className="relative">
            <select
              id="classId"
              name="classId"
              value={newAssignment.classId}
              onChange={handleChange}
              required
              className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-3 appearance-none border bg-white pr-10"
            >
              <option value="" disabled>Select a class</option>
              {mockClasses.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <IconChevronDown size={20} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none"/>
          </div>
        </div>

        {/* Due Date */}
        <div>
          <label htmlFor="dueDate" className="block text-sm font-medium text-gray-700">Due Date</label>
          <input
            type="date"
            id="dueDate"
            name="dueDate"
            value={newAssignment.dueDate}
            onChange={handleChange}
            required
            className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-3 border"
          />
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description / Instructions</label>
          <textarea
            id="description"
            name="description"
            value={newAssignment.description}
            onChange={handleChange}
            rows={4}
            placeholder="Provide detailed instructions for the students..."
            required
            className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-3 border resize-none"
          />
        </div>
        
        {/* Submit Button */}
        <button
          type="submit"
          className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition duration-150"
        >
          <IconSend size={18} className="mr-2"/> Create Assignment
        </button>
      </form>
    </div>
  );

  return (
    <div className="mt-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Active Assignments</h2>
        <button 
          onClick={() => setIsCreating(true)}
          className="flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition duration-150"
        >
          <IconPlus size={18} className="mr-1"/> New Assignment
        </button>
      </div>

      {isCreating ? (
        formContent
      ) : (
        // Placeholder for the list of existing assignments
        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
            <p className="text-gray-500">No active assignments found. Click "New Assignment" to get started.</p>
        </div>
      )}
    </div>
  );
};

export default AssignmentManager;
