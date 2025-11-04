import React from 'react';
// FIX: Import only necessary types from types.ts, as NAVIGATION is now defined in this file.
import { UserRole, Page } from '../types';

// FIX: Moved NavItem, icon components, and NAVIGATION from types.ts to here to resolve JSX errors in a .ts file.
export interface NavItem {
    page: Page;
    // FIX: Changed type from a function returning JSX.Element to React.FC to resolve "Cannot find namespace 'JSX'" error.
    icon: React.FC<React.SVGProps<SVGSVGElement>>;
}

const HomeIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
  </svg>
);

const UsersIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M15 21a6 6 0 00-9-5.197M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
);

const BookIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
    </svg>
);

const CalendarIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
);

const ChartIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
);

const DollarIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v.01M12 12v.01M12 12v.01M12 16v.01M12 16v.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const CheckIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

export const NAVIGATION: Record<UserRole, NavItem[]> = {
    Admin: [
        { page: 'Dashboard', icon: HomeIcon },
        { page: 'Users', icon: UsersIcon },
        { page: 'Fees', icon: DollarIcon },
        { page: 'Reports', icon: ChartIcon },
    ],
    Principal: [
        { page: 'Dashboard', icon: HomeIcon },
        { page: 'Teachers', icon: UsersIcon }, // Placeholder mapped to a page
        { page: 'Reports', icon: ChartIcon },
    ],
    Teacher: [
        { page: 'Dashboard', icon: HomeIcon },
        { page: 'Course Planner', icon: BookIcon },
        { page: 'Attendance', icon: CheckIcon },
        { page: 'Grades', icon: ChartIcon },
    ],
    Clerk: [
        { page: 'Dashboard', icon: HomeIcon },
        { page: 'Fees', icon: DollarIcon },
        { page: 'Payroll', icon: DollarIcon },
    ],
    Student: [
        { page: 'Dashboard', icon: HomeIcon },
        { page: 'Schedule', icon: CalendarIcon },
        { page: 'Grades', icon: ChartIcon },
        { page: 'Materials', icon: BookIcon },
    ],
    Parent: [
        { page: 'Dashboard', icon: HomeIcon },
        { page: 'Grades', icon: ChartIcon },
        { page: 'Attendance', icon: CheckIcon },
        { page: 'Fees', icon: DollarIcon },
    ],
};

interface SidebarProps {
  role: UserRole;
  activePage: Page;
  onNavigate: (page: Page) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ role, activePage, onNavigate }) => {
  const navItems = NAVIGATION[role];

  return (
    <aside className="w-64 bg-white dark:bg-gray-800 shadow-md flex-shrink-0 hidden md:flex flex-col">
      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Dashboard</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">{role} View</p>
      </div>
      <nav className="flex-1 px-4 py-4 space-y-2">
        {navItems.map(({ page, icon: Icon }) => (
          <a
            key={page}
            href="#"
            onClick={(e) => {
              e.preventDefault();
              onNavigate(page);
            }}
            className={`
              flex items-center px-4 py-2.5 rounded-lg transition-colors duration-200
              ${activePage === page 
                ? 'bg-indigo-600 text-white shadow-md' 
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
              }
            `}
          >
            <Icon className="w-6 h-6 mr-3" />
            <span className="font-medium">{page}</span>
          </a>
        ))}
      </nav>
      <div className="px-6 py-4 mt-auto border-t border-gray-200 dark:border-gray-700">
          <p className="text-xs text-gray-400 dark:text-gray-500">© 2024 AI School Corp.</p>
      </div>
    </aside>
  );
};