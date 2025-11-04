
import React from 'react';

interface PlaceholderPageProps {
  title: string;
}

export const PlaceholderPage: React.FC<PlaceholderPageProps> = ({ title }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 text-center">
      <div className="p-6 bg-indigo-100 dark:bg-indigo-900 rounded-full mb-6">
        <svg className="w-16 h-16 text-indigo-600 dark:text-indigo-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
        </svg>
      </div>
      <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-2">{title}</h1>
      <p className="text-lg text-gray-500 dark:text-gray-400">This feature is currently under construction.</p>
      <p className="mt-4 max-w-md text-gray-600 dark:text-gray-300">
        We're working hard to bring this to life. Check back soon for updates! In the meantime, explore other available features.
      </p>
    </div>
  );
};
