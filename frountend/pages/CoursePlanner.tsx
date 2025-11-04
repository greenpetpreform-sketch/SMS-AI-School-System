import React, { useState, useCallback } from 'react';
import { SyllabusInput } from '../components/SyllabusInput';
import { DateRangePicker } from '../components/DateRangePicker';
import { ScheduleDisplay } from '../components/ScheduleDisplay';
import { Loader } from '../components/Loader';
import { generateSchedule } from '../services/geminiService';
import type { ScheduleSession } from '../types';
import { useError } from '../context/ErrorContext';

export const CoursePlanner: React.FC = () => {
  const [syllabus, setSyllabus] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [schedule, setSchedule] = useState<ScheduleSession[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { setError, clearError } = useError();

  const handleGenerateSchedule = useCallback(async () => {
    clearError(); // Clear previous global errors before a new attempt

    if (!syllabus || !startDate || !endDate) {
      setError('Please provide a syllabus, start date, and end date.');
      return;
    }
    if (new Date(startDate) > new Date(endDate)) {
        setError('Start date cannot be after end date.');
        return;
    }

    setIsLoading(true);
    setSchedule(null);

    try {
      const generatedSchedule = await generateSchedule(syllabus, startDate, endDate);
      setSchedule(generatedSchedule);
    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(`Failed to generate schedule. ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  }, [syllabus, startDate, endDate, setError, clearError]);
  
  const isButtonDisabled = !syllabus || !startDate || !endDate || isLoading;

  return (
    <div className="max-w-5xl mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 md:p-8">
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">AI Course Planner</h1>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
                Paste your course syllabus, select a date range, and let AI create a detailed class schedule for you.
            </p>
            <div className="space-y-6">
                <SyllabusInput value={syllabus} onChange={setSyllabus} />
                <DateRangePicker 
                startDate={startDate} 
                endDate={endDate}
                onStartDateChange={setStartDate}
                onEndDateChange={setEndDate}
                />
            </div>
            <div className="mt-8 flex justify-center">
                <button
                onClick={handleGenerateSchedule}
                disabled={isButtonDisabled}
                className={`
                    px-8 py-4 text-lg font-semibold rounded-full shadow-lg transform transition-transform duration-200
                    ${isButtonDisabled 
                    ? 'bg-gray-400 dark:bg-gray-600 cursor-not-allowed' 
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white hover:scale-105 active:scale-95'
                    }
                `}
                >
                {isLoading ? 'Generating...' : '✨ Generate Schedule'}
                </button>
            </div>
        </div>

      {isLoading && <Loader />}
      {schedule && <ScheduleDisplay schedule={schedule} />}
    </div>
  );
};
