
import React from 'react';

interface SyllabusInputProps {
  value: string;
  onChange: (value: string) => void;
}

export const SyllabusInput: React.FC<SyllabusInputProps> = ({ value, onChange }) => {
  return (
    <div>
      <label htmlFor="syllabus" className="block text-lg font-semibold text-gray-700 dark:text-gray-200 mb-2">
        1. Paste Syllabus Content
      </label>
      <textarea
        id="syllabus"
        rows={12}
        className="w-full p-4 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
        placeholder="Paste your full course syllabus here, including topics, modules, and assignments..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
};
