
import React from 'react';
import type { ScheduleSession } from '../types';

interface ScheduleDisplayProps {
  schedule: ScheduleSession[];
}

export const ScheduleDisplay: React.FC<ScheduleDisplayProps> = ({ schedule }) => {
  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString + 'T00:00:00').toLocaleDateString(undefined, options);
  };

  return (
    <div className="mt-12">
      <h2 className="text-3xl font-bold text-center mb-8 text-gray-800 dark:text-white">Generated Course Schedule</h2>
      <div className="space-y-6">
        {schedule.map((session) => (
          <div key={session.day} className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden transition-transform hover:scale-[1.02] duration-300">
            <div className="p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center mb-4 sm:mb-0">
                  <div className="flex-shrink-0 w-16 h-16 bg-indigo-600 dark:bg-indigo-500 text-white rounded-full flex items-center justify-center font-bold text-2xl shadow-md">
                    {session.day}
                  </div>
                  <div className="ml-4">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">{session.topic}</h3>
                    <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">{formatDate(session.date)}</p>
                  </div>
                </div>
              </div>
              <div className="mt-4 pl-0 sm:pl-20 border-t border-gray-200 dark:border-gray-700 pt-4">
                <h4 className="font-semibold text-gray-700 dark:text-gray-300 mb-2">Activities & Objectives:</h4>
                <ul className="list-disc list-inside space-y-1 text-gray-600 dark:text-gray-400">
                  {session.activities.map((activity, index) => (
                    <li key={index}>{activity}</li>
                  ))}
                </ul>
                {session.materials && session.materials.length > 0 && (
                  <div className="mt-4">
                    <h4 className="font-semibold text-gray-700 dark:text-gray-300 mb-2">Materials & Readings:</h4>
                    <ul className="list-disc list-inside space-y-1 text-gray-600 dark:text-gray-400">
                      {session.materials.map((material, index) => (
                        <li key={index}>{material}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
