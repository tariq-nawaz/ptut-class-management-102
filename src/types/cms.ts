export type PortalRole = 'student' | 'admin';

export type StudentStatus = 'Active' | 'Inactive' | 'On Leave';

export type AttendanceStatus = 'Present' | 'Absent' | 'Late';

export type WeekDay =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday';

export interface Student {
  id: string;
  rollNo: string;
  name: string;
  email: string;
  phone: string;
  classId: string;
  status: StudentStatus;
  semester: string;
  program: string;
}

export interface Teacher {
  id: string;
  teacherId: string;
  name: string;
  email: string;
  department: string;
  specialization: string;
  assignedSubjectIds: string[];
}

export interface Subject {
  id: string;
  code: string;
  title: string;
  creditHours: number;
  description?: string;
}

export interface ClassSection {
  id: string;
  name: string;
  program: string;
  semester: string;
  shift: 'Morning' | 'Evening';
  academicYear: string;
}

export interface Enrollment {
  id: string;
  studentId: string;
  classId: string;
  subjectId: string;
  enrolledAt: string;
}

export interface ScheduleSlot {
  id: string;
  classId: string;
  subjectId: string;
  teacherId: string;
  day: WeekDay;
  startTime: string; // HH:mm 24-hour
  endTime: string;   // HH:mm 24-hour
  room: string;
}

export interface AttendanceRecord {
  id: string;
  classId: string;
  subjectId: string;
  studentId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  markedBy: string;
  updatedAt: string;
}

export interface DemoAccount {
  id: string;
  role: PortalRole;
  email: string;
  password: string;
  displayName: string;
  title: string;
  studentId?: string;
  teacherId?: string;
}

export interface CmsDatabase {
  version: number;
  students: Student[];
  teachers: Teacher[];
  subjects: Subject[];
  classes: ClassSection[];
  enrollments: Enrollment[];
  schedules: ScheduleSlot[];
  attendance: AttendanceRecord[];
}

export interface AuthSession {
  role: PortalRole;
  email: string;
  displayName: string;
  title: string;
  studentId?: string;
  teacherId?: string;
}

export interface ScheduleConflict {
  type: 'teacher' | 'room' | 'class';
  message: string;
  conflictingSlotId: string;
}

export interface SubjectAttendanceSummary {
  subject: Subject;
  totalClasses: number;
  present: number;
  late: number;
  absent: number;
  percentage: number;
  isLowAttendance: boolean;
}
