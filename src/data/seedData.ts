import { AttendanceRecord, CmsDatabase, DemoAccount } from '@/types/cms';
import { getTodayIsoDate } from '@/lib/cmsLogic';

export const SEED_VERSION = 1;

function offsetIsoDate(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    id: 'acc-admin-1',
    role: 'admin',
    email: 'zaigham.mushtaq@ptut.edu.pk',
    password: 'PTUT@Admin2026',
    displayName: 'Dr. Zaigham Mushtaq',
    title: 'Professor & Course Supervisor · Dept. of Software Engineering Technology',
    teacherId: 'tch-1',
  },
  {
    id: 'acc-teacher-2',
    role: 'admin',
    email: 'ayesha.siddiqa@ptut.edu.pk',
    password: 'PTUT@Faculty2026',
    displayName: 'Engr. Ayesha Siddiqa',
    title: 'Lecturer · Dept. of Software Engineering Technology',
    teacherId: 'tch-2',
  },
  {
    id: 'acc-student-1',
    role: 'student',
    email: 'hamza.tariq@students.ptut.edu.pk',
    password: 'PTUT@Student2026',
    displayName: 'Hamza Tariq',
    title: 'BSET-F23-A · Roll No: PTUT-BSET-F23-001',
    studentId: 'std-1',
  },
  {
    id: 'acc-student-2',
    role: 'student',
    email: 'ayesha.noor@students.ptut.edu.pk',
    password: 'PTUT@Student2026',
    displayName: 'Ayesha Noor',
    title: 'BSET-F23-A · Roll No: PTUT-BSET-F23-002',
    studentId: 'std-2',
  },
];

export function createInitialSeedData(): CmsDatabase {
  const today = getTodayIsoDate();
  const d1 = offsetIsoDate(1);
  const d2 = offsetIsoDate(2);
  const d3 = offsetIsoDate(3);
  const d4 = offsetIsoDate(4);
  const d5 = offsetIsoDate(7);

  const attendance: AttendanceRecord[] = [
    // SET-301 (Software Engineering & Architecture) - BSET-F23-A
    { id: 'att-01', classId: 'cls-1', subjectId: 'sub-3', studentId: 'std-1', date: d5, status: 'Present', markedBy: 'Dr. Zaigham Mushtaq', updatedAt: d5 },
    { id: 'att-02', classId: 'cls-1', subjectId: 'sub-3', studentId: 'std-2', date: d5, status: 'Present', markedBy: 'Dr. Zaigham Mushtaq', updatedAt: d5 },
    { id: 'att-03', classId: 'cls-1', subjectId: 'sub-3', studentId: 'std-3', date: d5, status: 'Late', markedBy: 'Dr. Zaigham Mushtaq', updatedAt: d5 },
    { id: 'att-04', classId: 'cls-1', subjectId: 'sub-3', studentId: 'std-4', date: d5, status: 'Absent', markedBy: 'Dr. Zaigham Mushtaq', updatedAt: d5 },

    { id: 'att-05', classId: 'cls-1', subjectId: 'sub-3', studentId: 'std-1', date: d3, status: 'Present', markedBy: 'Dr. Zaigham Mushtaq', updatedAt: d3 },
    { id: 'att-06', classId: 'cls-1', subjectId: 'sub-3', studentId: 'std-2', date: d3, status: 'Present', markedBy: 'Dr. Zaigham Mushtaq', updatedAt: d3 },
    { id: 'att-07', classId: 'cls-1', subjectId: 'sub-3', studentId: 'std-3', date: d3, status: 'Present', markedBy: 'Dr. Zaigham Mushtaq', updatedAt: d3 },
    { id: 'att-08', classId: 'cls-1', subjectId: 'sub-3', studentId: 'std-4', date: d3, status: 'Present', markedBy: 'Dr. Zaigham Mushtaq', updatedAt: d3 },

    { id: 'att-09', classId: 'cls-1', subjectId: 'sub-3', studentId: 'std-1', date: today, status: 'Present', markedBy: 'Dr. Zaigham Mushtaq', updatedAt: today },
    { id: 'att-10', classId: 'cls-1', subjectId: 'sub-3', studentId: 'std-2', date: today, status: 'Present', markedBy: 'Dr. Zaigham Mushtaq', updatedAt: today },
    { id: 'att-11', classId: 'cls-1', subjectId: 'sub-3', studentId: 'std-3', date: today, status: 'Late', markedBy: 'Dr. Zaigham Mushtaq', updatedAt: today },
    { id: 'att-12', classId: 'cls-1', subjectId: 'sub-3', studentId: 'std-4', date: today, status: 'Present', markedBy: 'Dr. Zaigham Mushtaq', updatedAt: today },

    // SET-308 (Web Engineering & Full-Stack Tech) - BSET-F23-A
    { id: 'att-13', classId: 'cls-1', subjectId: 'sub-5', studentId: 'std-1', date: d4, status: 'Present', markedBy: 'Dr. Zaigham Mushtaq', updatedAt: d4 },
    { id: 'att-14', classId: 'cls-1', subjectId: 'sub-5', studentId: 'std-2', date: d4, status: 'Present', markedBy: 'Dr. Zaigham Mushtaq', updatedAt: d4 },
    { id: 'att-15', classId: 'cls-1', subjectId: 'sub-5', studentId: 'std-3', date: d4, status: 'Absent', markedBy: 'Dr. Zaigham Mushtaq', updatedAt: d4 },
    { id: 'att-16', classId: 'cls-1', subjectId: 'sub-5', studentId: 'std-4', date: d4, status: 'Present', markedBy: 'Dr. Zaigham Mushtaq', updatedAt: d4 },

    { id: 'att-17', classId: 'cls-1', subjectId: 'sub-5', studentId: 'std-1', date: d1, status: 'Late', markedBy: 'Dr. Zaigham Mushtaq', updatedAt: d1 },
    { id: 'att-18', classId: 'cls-1', subjectId: 'sub-5', studentId: 'std-2', date: d1, status: 'Present', markedBy: 'Dr. Zaigham Mushtaq', updatedAt: d1 },
    { id: 'att-19', classId: 'cls-1', subjectId: 'sub-5', studentId: 'std-3', date: d1, status: 'Present', markedBy: 'Dr. Zaigham Mushtaq', updatedAt: d1 },
    { id: 'att-20', classId: 'cls-1', subjectId: 'sub-5', studentId: 'std-4', date: d1, status: 'Absent', markedBy: 'Dr. Zaigham Mushtaq', updatedAt: d1 },

    // SET-305 (Database Management Systems) - BSET-F23-A (std-1 has 66.7% -> triggers low attendance alert!)
    { id: 'att-21', classId: 'cls-1', subjectId: 'sub-4', studentId: 'std-1', date: d5, status: 'Absent', markedBy: 'Engr. Ayesha Siddiqa', updatedAt: d5 },
    { id: 'att-22', classId: 'cls-1', subjectId: 'sub-4', studentId: 'std-2', date: d5, status: 'Present', markedBy: 'Engr. Ayesha Siddiqa', updatedAt: d5 },
    { id: 'att-23', classId: 'cls-1', subjectId: 'sub-4', studentId: 'std-3', date: d5, status: 'Present', markedBy: 'Engr. Ayesha Siddiqa', updatedAt: d5 },
    { id: 'att-24', classId: 'cls-1', subjectId: 'sub-4', studentId: 'std-4', date: d5, status: 'Present', markedBy: 'Engr. Ayesha Siddiqa', updatedAt: d5 },

    { id: 'att-25', classId: 'cls-1', subjectId: 'sub-4', studentId: 'std-1', date: d2, status: 'Present', markedBy: 'Engr. Ayesha Siddiqa', updatedAt: d2 },
    { id: 'att-26', classId: 'cls-1', subjectId: 'sub-4', studentId: 'std-2', date: d2, status: 'Present', markedBy: 'Engr. Ayesha Siddiqa', updatedAt: d2 },
    { id: 'att-27', classId: 'cls-1', subjectId: 'sub-4', studentId: 'std-3', date: d2, status: 'Absent', markedBy: 'Engr. Ayesha Siddiqa', updatedAt: d2 },
    { id: 'att-28', classId: 'cls-1', subjectId: 'sub-4', studentId: 'std-4', date: d2, status: 'Late', markedBy: 'Engr. Ayesha Siddiqa', updatedAt: d2 },

    { id: 'att-29', classId: 'cls-1', subjectId: 'sub-4', studentId: 'std-1', date: today, status: 'Absent', markedBy: 'Engr. Ayesha Siddiqa', updatedAt: today },
    { id: 'att-30', classId: 'cls-1', subjectId: 'sub-4', studentId: 'std-2', date: today, status: 'Present', markedBy: 'Engr. Ayesha Siddiqa', updatedAt: today },
    { id: 'att-31', classId: 'cls-1', subjectId: 'sub-4', studentId: 'std-3', date: today, status: 'Present', markedBy: 'Engr. Ayesha Siddiqa', updatedAt: today },
    { id: 'att-32', classId: 'cls-1', subjectId: 'sub-4', studentId: 'std-4', date: today, status: 'Present', markedBy: 'Engr. Ayesha Siddiqa', updatedAt: today },

    // SET-402 (Software Quality Assurance & Testing) - BSET-F23-A
    { id: 'att-33', classId: 'cls-1', subjectId: 'sub-6', studentId: 'std-1', date: d2, status: 'Present', markedBy: 'Dr. Sanaullah Qureshi', updatedAt: d2 },
    { id: 'att-34', classId: 'cls-1', subjectId: 'sub-6', studentId: 'std-2', date: d2, status: 'Present', markedBy: 'Dr. Sanaullah Qureshi', updatedAt: d2 },
    { id: 'att-35', classId: 'cls-1', subjectId: 'sub-6', studentId: 'std-3', date: d2, status: 'Present', markedBy: 'Dr. Sanaullah Qureshi', updatedAt: d2 },
    { id: 'att-36', classId: 'cls-1', subjectId: 'sub-6', studentId: 'std-4', date: d2, status: 'Present', markedBy: 'Dr. Sanaullah Qureshi', updatedAt: d2 },

    // BSET-F23-B today's attendance
    { id: 'att-37', classId: 'cls-2', subjectId: 'sub-3', studentId: 'std-5', date: today, status: 'Present', markedBy: 'Dr. Zaigham Mushtaq', updatedAt: today },
    { id: 'att-38', classId: 'cls-2', subjectId: 'sub-3', studentId: 'std-6', date: today, status: 'Present', markedBy: 'Dr. Zaigham Mushtaq', updatedAt: today },
    { id: 'att-39', classId: 'cls-2', subjectId: 'sub-3', studentId: 'std-7', date: today, status: 'Absent', markedBy: 'Dr. Zaigham Mushtaq', updatedAt: today },

    // BSET-F24-A attendance
    { id: 'att-40', classId: 'cls-3', subjectId: 'sub-1', studentId: 'std-8', date: d1, status: 'Present', markedBy: 'Engr. Bilal Ahmed Khan', updatedAt: d1 },
    { id: 'att-41', classId: 'cls-3', subjectId: 'sub-1', studentId: 'std-9', date: d1, status: 'Late', markedBy: 'Engr. Bilal Ahmed Khan', updatedAt: d1 },
    { id: 'att-42', classId: 'cls-3', subjectId: 'sub-1', studentId: 'std-10', date: d1, status: 'Present', markedBy: 'Engr. Bilal Ahmed Khan', updatedAt: d1 },
  ];

  return {
    version: SEED_VERSION,
    classes: [
      {
        id: 'cls-1',
        name: 'BSET-F23-A',
        program: 'B.Sc. Software Engineering Technology',
        semester: '5th Semester',
        shift: 'Morning',
        academicYear: '2023–2027',
      },
      {
        id: 'cls-2',
        name: 'BSET-F23-B',
        program: 'B.Sc. Software Engineering Technology',
        semester: '5th Semester',
        shift: 'Morning',
        academicYear: '2023–2027',
      },
      {
        id: 'cls-3',
        name: 'BSET-F24-A',
        program: 'B.Sc. Software Engineering Technology',
        semester: '3rd Semester',
        shift: 'Evening',
        academicYear: '2024–2028',
      },
    ],
    subjects: [
      {
        id: 'sub-1',
        code: 'SET-201',
        title: 'Object-Oriented Programming',
        creditHours: 4,
        description: 'Core OOP principles, design patterns, and SOLID architecture in Java/TypeScript.',
      },
      {
        id: 'sub-2',
        code: 'SET-204',
        title: 'Data Structures & Algorithms',
        creditHours: 4,
        description: 'Trees, graphs, hashing, sorting, and asymptotic complexity analysis.',
      },
      {
        id: 'sub-3',
        code: 'SET-301',
        title: 'Software Engineering & Architecture',
        creditHours: 3,
        description: 'SDLC, Agile engineering, requirements modeling, and modular system design.',
      },
      {
        id: 'sub-4',
        code: 'SET-305',
        title: 'Database Management Systems',
        creditHours: 4,
        description: 'Relational algebra, normalization, SQL query optimization, and transactions.',
      },
      {
        id: 'sub-5',
        code: 'SET-308',
        title: 'Web Engineering & Full-Stack Tech',
        creditHours: 3,
        description: 'Modern Next.js/React web architecture, REST APIs, and cloud deployment.',
      },
      {
        id: 'sub-6',
        code: 'SET-402',
        title: 'Software Quality Assurance & Testing',
        creditHours: 3,
        description: 'Automated testing, CI verification, static analysis, and defect management.',
      },
    ],
    teachers: [
      {
        id: 'tch-1',
        teacherId: 'PTUT-SET-001',
        name: 'Dr. Zaigham Mushtaq',
        email: 'zaigham.mushtaq@ptut.edu.pk',
        department: 'Software Engineering Technology',
        specialization: 'Software Architecture & Web Engineering',
        assignedSubjectIds: ['sub-3', 'sub-5'],
      },
      {
        id: 'tch-2',
        teacherId: 'PTUT-SET-004',
        name: 'Engr. Ayesha Siddiqa',
        email: 'ayesha.siddiqa@ptut.edu.pk',
        department: 'Software Engineering Technology',
        specialization: 'Database Systems & Data Engineering',
        assignedSubjectIds: ['sub-4', 'sub-2'],
      },
      {
        id: 'tch-3',
        teacherId: 'PTUT-SET-007',
        name: 'Engr. Bilal Ahmed Khan',
        email: 'bilal.khan@ptut.edu.pk',
        department: 'Software Engineering Technology',
        specialization: 'Object-Oriented Systems & Algorithms',
        assignedSubjectIds: ['sub-1', 'sub-2'],
      },
      {
        id: 'tch-4',
        teacherId: 'PTUT-SET-011',
        name: 'Dr. Sanaullah Qureshi',
        email: 'sanaullah.qureshi@ptut.edu.pk',
        department: 'Software Engineering Technology',
        specialization: 'Software Quality & Verification',
        assignedSubjectIds: ['sub-6'],
      },
    ],
    students: [
      {
        id: 'std-1',
        rollNo: 'PTUT-BSET-F23-001',
        name: 'Hamza Tariq',
        email: 'hamza.tariq@students.ptut.edu.pk',
        phone: '+92-300-4128901',
        classId: 'cls-1',
        status: 'Active',
        semester: '5th Semester',
        program: 'B.Sc. Software Engineering Technology',
      },
      {
        id: 'std-2',
        rollNo: 'PTUT-BSET-F23-002',
        name: 'Ayesha Noor',
        email: 'ayesha.noor@students.ptut.edu.pk',
        phone: '+92-321-4589012',
        classId: 'cls-1',
        status: 'Active',
        semester: '5th Semester',
        program: 'B.Sc. Software Engineering Technology',
      },
      {
        id: 'std-3',
        rollNo: 'PTUT-BSET-F23-003',
        name: 'Muhammad Usman Raza',
        email: 'usman.raza@students.ptut.edu.pk',
        phone: '+92-333-4901234',
        classId: 'cls-1',
        status: 'Active',
        semester: '5th Semester',
        program: 'B.Sc. Software Engineering Technology',
      },
      {
        id: 'std-4',
        rollNo: 'PTUT-BSET-F23-004',
        name: 'Fatima Zahid',
        email: 'fatima.zahid@students.ptut.edu.pk',
        phone: '+92-345-5123456',
        classId: 'cls-1',
        status: 'Active',
        semester: '5th Semester',
        program: 'B.Sc. Software Engineering Technology',
      },
      {
        id: 'std-5',
        rollNo: 'PTUT-BSET-F23-018',
        name: 'Zainab Ali',
        email: 'zainab.ali@students.ptut.edu.pk',
        phone: '+92-301-6789012',
        classId: 'cls-2',
        status: 'Active',
        semester: '5th Semester',
        program: 'B.Sc. Software Engineering Technology',
      },
      {
        id: 'std-6',
        rollNo: 'PTUT-BSET-F23-019',
        name: 'Saad Mahmood',
        email: 'saad.mahmood@students.ptut.edu.pk',
        phone: '+92-312-7890123',
        classId: 'cls-2',
        status: 'Active',
        semester: '5th Semester',
        program: 'B.Sc. Software Engineering Technology',
      },
      {
        id: 'std-7',
        rollNo: 'PTUT-BSET-F23-020',
        name: 'Hira Nawaz',
        email: 'hira.nawaz@students.ptut.edu.pk',
        phone: '+92-334-8901234',
        classId: 'cls-2',
        status: 'On Leave',
        semester: '5th Semester',
        program: 'B.Sc. Software Engineering Technology',
      },
      {
        id: 'std-8',
        rollNo: 'PTUT-BSET-F24-005',
        name: 'Ahmad Hassan',
        email: 'ahmad.hassan@students.ptut.edu.pk',
        phone: '+92-302-9012345',
        classId: 'cls-3',
        status: 'Active',
        semester: '3rd Semester',
        program: 'B.Sc. Software Engineering Technology',
      },
      {
        id: 'std-9',
        rollNo: 'PTUT-BSET-F24-006',
        name: 'Maryam Aslam',
        email: 'maryam.aslam@students.ptut.edu.pk',
        phone: '+92-322-1122334',
        classId: 'cls-3',
        status: 'Active',
        semester: '3rd Semester',
        program: 'B.Sc. Software Engineering Technology',
      },
      {
        id: 'std-10',
        rollNo: 'PTUT-BSET-F24-007',
        name: 'Daniyal Farooq',
        email: 'daniyal.farooq@students.ptut.edu.pk',
        phone: '+92-315-2233445',
        classId: 'cls-3',
        status: 'Active',
        semester: '3rd Semester',
        program: 'B.Sc. Software Engineering Technology',
      },
    ],
    enrollments: [
      // BSET-F23-A students -> SET-301, SET-305, SET-308, SET-402
      { id: 'enr-01', studentId: 'std-1', classId: 'cls-1', subjectId: 'sub-3', enrolledAt: '2026-09-01' },
      { id: 'enr-02', studentId: 'std-1', classId: 'cls-1', subjectId: 'sub-4', enrolledAt: '2026-09-01' },
      { id: 'enr-03', studentId: 'std-1', classId: 'cls-1', subjectId: 'sub-5', enrolledAt: '2026-09-01' },
      { id: 'enr-04', studentId: 'std-1', classId: 'cls-1', subjectId: 'sub-6', enrolledAt: '2026-09-01' },

      { id: 'enr-05', studentId: 'std-2', classId: 'cls-1', subjectId: 'sub-3', enrolledAt: '2026-09-01' },
      { id: 'enr-06', studentId: 'std-2', classId: 'cls-1', subjectId: 'sub-4', enrolledAt: '2026-09-01' },
      { id: 'enr-07', studentId: 'std-2', classId: 'cls-1', subjectId: 'sub-5', enrolledAt: '2026-09-01' },
      { id: 'enr-08', studentId: 'std-2', classId: 'cls-1', subjectId: 'sub-6', enrolledAt: '2026-09-01' },

      { id: 'enr-09', studentId: 'std-3', classId: 'cls-1', subjectId: 'sub-3', enrolledAt: '2026-09-01' },
      { id: 'enr-10', studentId: 'std-3', classId: 'cls-1', subjectId: 'sub-4', enrolledAt: '2026-09-01' },
      { id: 'enr-11', studentId: 'std-3', classId: 'cls-1', subjectId: 'sub-5', enrolledAt: '2026-09-01' },
      { id: 'enr-12', studentId: 'std-3', classId: 'cls-1', subjectId: 'sub-6', enrolledAt: '2026-09-01' },

      { id: 'enr-13', studentId: 'std-4', classId: 'cls-1', subjectId: 'sub-3', enrolledAt: '2026-09-01' },
      { id: 'enr-14', studentId: 'std-4', classId: 'cls-1', subjectId: 'sub-4', enrolledAt: '2026-09-01' },
      { id: 'enr-15', studentId: 'std-4', classId: 'cls-1', subjectId: 'sub-5', enrolledAt: '2026-09-01' },
      { id: 'enr-16', studentId: 'std-4', classId: 'cls-1', subjectId: 'sub-6', enrolledAt: '2026-09-01' },

      // BSET-F23-B students -> SET-301, SET-305, SET-308
      { id: 'enr-17', studentId: 'std-5', classId: 'cls-2', subjectId: 'sub-3', enrolledAt: '2026-09-01' },
      { id: 'enr-18', studentId: 'std-5', classId: 'cls-2', subjectId: 'sub-4', enrolledAt: '2026-09-01' },
      { id: 'enr-19', studentId: 'std-5', classId: 'cls-2', subjectId: 'sub-5', enrolledAt: '2026-09-01' },

      { id: 'enr-20', studentId: 'std-6', classId: 'cls-2', subjectId: 'sub-3', enrolledAt: '2026-09-01' },
      { id: 'enr-21', studentId: 'std-6', classId: 'cls-2', subjectId: 'sub-4', enrolledAt: '2026-09-01' },
      { id: 'enr-22', studentId: 'std-6', classId: 'cls-2', subjectId: 'sub-5', enrolledAt: '2026-09-01' },

      { id: 'enr-23', studentId: 'std-7', classId: 'cls-2', subjectId: 'sub-3', enrolledAt: '2026-09-01' },
      { id: 'enr-24', studentId: 'std-7', classId: 'cls-2', subjectId: 'sub-4', enrolledAt: '2026-09-01' },

      // BSET-F24-A students -> SET-201, SET-204
      { id: 'enr-25', studentId: 'std-8', classId: 'cls-3', subjectId: 'sub-1', enrolledAt: '2026-09-01' },
      { id: 'enr-26', studentId: 'std-8', classId: 'cls-3', subjectId: 'sub-2', enrolledAt: '2026-09-01' },

      { id: 'enr-27', studentId: 'std-9', classId: 'cls-3', subjectId: 'sub-1', enrolledAt: '2026-09-01' },
      { id: 'enr-28', studentId: 'std-9', classId: 'cls-3', subjectId: 'sub-2', enrolledAt: '2026-09-01' },

      { id: 'enr-29', studentId: 'std-10', classId: 'cls-3', subjectId: 'sub-1', enrolledAt: '2026-09-01' },
      { id: 'enr-30', studentId: 'std-10', classId: 'cls-3', subjectId: 'sub-2', enrolledAt: '2026-09-01' },
    ],
    schedules: [
      // Monday
      {
        id: 'sch-01',
        classId: 'cls-1',
        subjectId: 'sub-3',
        teacherId: 'tch-1',
        day: 'Monday',
        startTime: '08:30',
        endTime: '10:00',
        room: 'Lecture Hall 102',
      },
      {
        id: 'sch-02',
        classId: 'cls-1',
        subjectId: 'sub-4',
        teacherId: 'tch-2',
        day: 'Monday',
        startTime: '10:15',
        endTime: '11:45',
        room: 'SE-Lab 1',
      },
      {
        id: 'sch-03',
        classId: 'cls-2',
        subjectId: 'sub-5',
        teacherId: 'tch-1',
        day: 'Monday',
        startTime: '12:00',
        endTime: '13:30',
        room: 'Tianjin Innovation Lab',
      },
      // Tuesday
      {
        id: 'sch-04',
        classId: 'cls-1',
        subjectId: 'sub-5',
        teacherId: 'tch-1',
        day: 'Tuesday',
        startTime: '09:00',
        endTime: '10:30',
        room: 'SE-Lab 2',
      },
      {
        id: 'sch-05',
        classId: 'cls-2',
        subjectId: 'sub-4',
        teacherId: 'tch-2',
        day: 'Tuesday',
        startTime: '10:45',
        endTime: '12:15',
        room: 'SE-Lab 1',
      },
      {
        id: 'sch-06',
        classId: 'cls-3',
        subjectId: 'sub-1',
        teacherId: 'tch-3',
        day: 'Tuesday',
        startTime: '14:00',
        endTime: '15:30',
        room: 'Smart Classroom 204',
      },
      // Wednesday
      {
        id: 'sch-07',
        classId: 'cls-1',
        subjectId: 'sub-6',
        teacherId: 'tch-4',
        day: 'Wednesday',
        startTime: '08:30',
        endTime: '10:00',
        room: 'Smart Classroom 204',
      },
      {
        id: 'sch-08',
        classId: 'cls-2',
        subjectId: 'sub-3',
        teacherId: 'tch-1',
        day: 'Wednesday',
        startTime: '10:15',
        endTime: '11:45',
        room: 'Lecture Hall 102',
      },
      {
        id: 'sch-09',
        classId: 'cls-3',
        subjectId: 'sub-2',
        teacherId: 'tch-3',
        day: 'Wednesday',
        startTime: '14:00',
        endTime: '15:30',
        room: 'SE-Lab 2',
      },
      // Thursday
      {
        id: 'sch-10',
        classId: 'cls-1',
        subjectId: 'sub-3',
        teacherId: 'tch-1',
        day: 'Thursday',
        startTime: '09:00',
        endTime: '10:30',
        room: 'Lecture Hall 102',
      },
      {
        id: 'sch-11',
        classId: 'cls-1',
        subjectId: 'sub-5',
        teacherId: 'tch-1',
        day: 'Thursday',
        startTime: '11:00',
        endTime: '12:30',
        room: 'Tianjin Innovation Lab',
      },
      // Friday
      {
        id: 'sch-12',
        classId: 'cls-1',
        subjectId: 'sub-4',
        teacherId: 'tch-2',
        day: 'Friday',
        startTime: '08:30',
        endTime: '10:00',
        room: 'SE-Lab 1',
      },
      {
        id: 'sch-13',
        classId: 'cls-3',
        subjectId: 'sub-1',
        teacherId: 'tch-3',
        day: 'Friday',
        startTime: '14:30',
        endTime: '16:00',
        room: 'SE-Lab 2',
      },
    ],
    attendance,
  };
}
