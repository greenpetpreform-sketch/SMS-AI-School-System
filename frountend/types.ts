
export interface ScheduleSession {
  day: number;
  date: string;
  topic: string;
  activities: string[];
  materials?: string[];
}

export const ROLES = ['Admin', 'Principal', 'Teacher', 'Clerk', 'Student', 'Parent'] as const;
export type UserRole = typeof ROLES[number];

export type Page = 
  | 'Dashboard' 
  | 'Users' 
  | 'Settings' 
  | 'Reports'
  | 'Course Planner'
  | 'Attendance'
  | 'Grades'
  | 'Communication'
  | 'Fees'
  | 'Payroll'
  | 'Schedule'
  | 'Materials'
  | 'Teachers';
