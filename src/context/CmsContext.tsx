'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  AttendanceRecord,
  AttendanceStatus,
  AuthSession,
  ClassSection,
  CmsDatabase,
  PortalRole,
  ScheduleConflict,
  ScheduleSlot,
  Student,
  Subject,
  Teacher,
} from '@/types/cms';
import { createInitialSeedData, DEMO_ACCOUNTS } from '@/data/seedData';
import {
  detectScheduleConflicts,
  getTodayIsoDate,
  hasDuplicateEnrollment,
} from '@/lib/cmsLogic';
import {
  loadPersistedDatabase,
  loadPersistedSession,
  resetPersistedDatabase,
  savePersistedDatabase,
  savePersistedSession,
} from '@/lib/storage';

export interface ToastMessage {
  id: string;
  type: 'success' | 'danger' | 'warning' | 'info';
  text: string;
}

export interface ActionResult {
  ok: boolean;
  message: string;
  conflicts?: ScheduleConflict[];
}

interface CmsContextValue {
  db: CmsDatabase;
  session: AuthSession | null;
  hydrated: boolean;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  notify: (type: ToastMessage['type'], text: string) => void;

  // Auth
  loginWithCredentials: (
    email: string,
    password: string,
    preferredRole?: PortalRole
  ) => ActionResult;
  loginWithDemoAccount: (accountId: string) => void;
  logout: () => void;
  resetDemoData: () => void;

  // Student CRUD
  addStudent: (input: Omit<Student, 'id'>) => ActionResult;
  updateStudent: (student: Student) => ActionResult;
  deleteStudent: (studentId: string) => ActionResult;

  // Teacher CRUD
  addTeacher: (input: Omit<Teacher, 'id'>) => ActionResult;
  updateTeacher: (teacher: Teacher) => ActionResult;
  deleteTeacher: (teacherId: string) => ActionResult;

  // Subject CRUD
  addSubject: (input: Omit<Subject, 'id'>) => ActionResult;
  updateSubject: (subject: Subject) => ActionResult;
  deleteSubject: (subjectId: string) => ActionResult;

  // Class CRUD
  addClassSection: (input: Omit<ClassSection, 'id'>) => ActionResult;
  updateClassSection: (cls: ClassSection) => ActionResult;
  deleteClassSection: (classId: string) => ActionResult;

  // Enrollments
  enrollStudent: (studentId: string, classId: string, subjectId: string) => ActionResult;
  bulkEnrollClassStudents: (classId: string, subjectId: string) => ActionResult;
  unenrollStudent: (enrollmentId: string) => ActionResult;

  // Schedules
  addSchedule: (input: Omit<ScheduleSlot, 'id'>) => ActionResult;
  updateSchedule: (slot: ScheduleSlot) => ActionResult;
  deleteSchedule: (slotId: string) => ActionResult;

  // Attendance
  saveAttendanceBatch: (
    classId: string,
    subjectId: string,
    date: string,
    entries: { studentId: string; status: AttendanceStatus }[]
  ) => ActionResult;
}

const CmsContext = createContext<CmsContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function CmsProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<CmsDatabase>(() => createInitialSeedData());
  const [session, setSession] = useState<AuthSession | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    setDb(loadPersistedDatabase());
    setSession(loadPersistedSession());
    setHydrated(true);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback((type: ToastMessage['type'], text: string) => {
    const id = makeId('toast');
    setToasts((prev) => [...prev.slice(-3), { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const updateDb = useCallback((updater: (prev: CmsDatabase) => CmsDatabase) => {
    setDb((prev) => {
      const next = updater(prev);
      savePersistedDatabase(next);
      return next;
    });
  }, []);

  const loginWithCredentials = useCallback(
    (email: string, password: string, preferredRole?: PortalRole): ActionResult => {
      const normalizedEmail = email.trim().toLowerCase();
      if (!normalizedEmail || !password.trim()) {
        return { ok: false, message: 'Please enter both email and password.' };
      }

      const demoMatch = DEMO_ACCOUNTS.find(
        (acc) =>
          acc.email.toLowerCase() === normalizedEmail &&
          acc.password === password
      );

      if (demoMatch) {
        if (preferredRole && demoMatch.role !== preferredRole) {
          return {
            ok: false,
            message: `This account belongs to the ${demoMatch.role === 'admin' ? 'Admin / Teacher' : 'Student'} Portal. Switch the portal tab or use matching credentials.`,
          };
        }
        const nextSession: AuthSession = {
          role: demoMatch.role,
          email: demoMatch.email,
          displayName: demoMatch.displayName,
          title: demoMatch.title,
          studentId: demoMatch.studentId,
          teacherId: demoMatch.teacherId,
        };
        setSession(nextSession);
        savePersistedSession(nextSession);
        notify('success', `Welcome back, ${demoMatch.displayName}.`);
        return { ok: true, message: 'Signed in successfully.' };
      }

      // Allow any seeded/added student or teacher to sign in using standard demo password
      const matchedStudent = db.students.find(
        (s) => s.email.toLowerCase() === normalizedEmail
      );
      if (matchedStudent && password === 'PTUT@Student2026') {
        if (preferredRole && preferredRole !== 'student') {
          return {
            ok: false,
            message: 'Student email cannot access the Admin / Teacher Portal.',
          };
        }
        const clsName =
          db.classes.find((c) => c.id === matchedStudent.classId)?.name ?? 'BSET';
        const nextSession: AuthSession = {
          role: 'student',
          email: matchedStudent.email,
          displayName: matchedStudent.name,
          title: `${clsName} · Roll No: ${matchedStudent.rollNo}`,
          studentId: matchedStudent.id,
        };
        setSession(nextSession);
        savePersistedSession(nextSession);
        notify('success', `Signed in as ${matchedStudent.name}.`);
        return { ok: true, message: 'Signed in successfully.' };
      }

      const matchedTeacher = db.teachers.find(
        (t) => t.email.toLowerCase() === normalizedEmail
      );
      if (matchedTeacher && password === 'PTUT@Faculty2026') {
        if (preferredRole && preferredRole !== 'admin') {
          return {
            ok: false,
            message: 'Faculty email belongs to the Admin / Teacher Portal.',
          };
        }
        const nextSession: AuthSession = {
          role: 'admin',
          email: matchedTeacher.email,
          displayName: matchedTeacher.name,
          title: `${matchedTeacher.specialization} · Dept. of ${matchedTeacher.department}`,
          teacherId: matchedTeacher.id,
        };
        setSession(nextSession);
        savePersistedSession(nextSession);
        notify('success', `Signed in as ${matchedTeacher.name}.`);
        return { ok: true, message: 'Signed in successfully.' };
      }

      return {
        ok: false,
        message: 'Invalid PTUT credentials. Use the quick demo access buttons or check your email and password.',
      };
    },
    [db.classes, db.students, db.teachers, notify]
  );

  const loginWithDemoAccount = useCallback(
    (accountId: string) => {
      const acc = DEMO_ACCOUNTS.find((a) => a.id === accountId);
      if (!acc) return;
      const nextSession: AuthSession = {
        role: acc.role,
        email: acc.email,
        displayName: acc.displayName,
        title: acc.title,
        studentId: acc.studentId,
        teacherId: acc.teacherId,
      };
      setSession(nextSession);
      savePersistedSession(nextSession);
      notify('success', `Signed in to ${acc.role === 'admin' ? 'Admin / Teacher' : 'Student'} Portal as ${acc.displayName}.`);
    },
    [notify]
  );

  const logout = useCallback(() => {
    setSession(null);
    savePersistedSession(null);
    notify('info', 'You have been signed out.');
  }, [notify]);

  const resetDemoData = useCallback(() => {
    const fresh = resetPersistedDatabase();
    setDb(fresh);
    notify('info', 'PTUT demo dataset restored to initial seeded state.');
  }, [notify]);

  // Student CRUD
  const addStudent = useCallback(
    (input: Omit<Student, 'id'>): ActionResult => {
      const duplicateRoll = db.students.some(
        (s) => s.rollNo.trim().toLowerCase() === input.rollNo.trim().toLowerCase()
      );
      if (duplicateRoll) {
        return { ok: false, message: `Roll number "${input.rollNo}" already exists.` };
      }
      const duplicateEmail = db.students.some(
        (s) => s.email.trim().toLowerCase() === input.email.trim().toLowerCase()
      );
      if (duplicateEmail) {
        return { ok: false, message: `Email "${input.email}" is already registered.` };
      }
      const newStudent: Student = { ...input, id: makeId('std') };
      updateDb((prev) => ({ ...prev, students: [newStudent, ...prev.students] }));
      notify('success', `Added student ${newStudent.name} (${newStudent.rollNo}).`);
      return { ok: true, message: 'Student added successfully.' };
    },
    [db.students, notify, updateDb]
  );

  const updateStudent = useCallback(
    (student: Student): ActionResult => {
      const duplicateRoll = db.students.some(
        (s) =>
          s.id !== student.id &&
          s.rollNo.trim().toLowerCase() === student.rollNo.trim().toLowerCase()
      );
      if (duplicateRoll) {
        return { ok: false, message: `Roll number "${student.rollNo}" is already used by another student.` };
      }
      updateDb((prev) => ({
        ...prev,
        students: prev.students.map((s) => (s.id === student.id ? student : s)),
      }));
      notify('success', `Updated student record for ${student.name}.`);
      return { ok: true, message: 'Student updated successfully.' };
    },
    [db.students, notify, updateDb]
  );

  const deleteStudent = useCallback(
    (studentId: string): ActionResult => {
      const target = db.students.find((s) => s.id === studentId);
      updateDb((prev) => ({
        ...prev,
        students: prev.students.filter((s) => s.id !== studentId),
        enrollments: prev.enrollments.filter((e) => e.studentId !== studentId),
        attendance: prev.attendance.filter((a) => a.studentId !== studentId),
      }));
      notify('warning', `Deleted student ${target?.name ?? ''} and linked records.`);
      return { ok: true, message: 'Student removed.' };
    },
    [db.students, notify, updateDb]
  );

  // Teacher CRUD
  const addTeacher = useCallback(
    (input: Omit<Teacher, 'id'>): ActionResult => {
      const duplicateId = db.teachers.some(
        (t) => t.teacherId.trim().toLowerCase() === input.teacherId.trim().toLowerCase()
      );
      if (duplicateId) {
        return { ok: false, message: `Teacher ID "${input.teacherId}" already exists.` };
      }
      const newTeacher: Teacher = { ...input, id: makeId('tch') };
      updateDb((prev) => ({ ...prev, teachers: [newTeacher, ...prev.teachers] }));
      notify('success', `Added faculty member ${newTeacher.name}.`);
      return { ok: true, message: 'Teacher added successfully.' };
    },
    [db.teachers, notify, updateDb]
  );

  const updateTeacher = useCallback(
    (teacher: Teacher): ActionResult => {
      updateDb((prev) => ({
        ...prev,
        teachers: prev.teachers.map((t) => (t.id === teacher.id ? teacher : t)),
      }));
      notify('success', `Updated faculty profile for ${teacher.name}.`);
      return { ok: true, message: 'Teacher updated successfully.' };
    },
    [notify, updateDb]
  );

  const deleteTeacher = useCallback(
    (teacherId: string): ActionResult => {
      const hasSchedules = db.schedules.some((s) => s.teacherId === teacherId);
      if (hasSchedules) {
        return {
          ok: false,
          message: 'Cannot delete a teacher who is assigned to active class schedules. Reassign or remove their schedules first.',
        };
      }
      const target = db.teachers.find((t) => t.id === teacherId);
      updateDb((prev) => ({
        ...prev,
        teachers: prev.teachers.filter((t) => t.id !== teacherId),
      }));
      notify('warning', `Removed faculty member ${target?.name ?? ''}.`);
      return { ok: true, message: 'Teacher deleted.' };
    },
    [db.schedules, db.teachers, notify, updateDb]
  );

  // Subject CRUD
  const addSubject = useCallback(
    (input: Omit<Subject, 'id'>): ActionResult => {
      const duplicateCode = db.subjects.some(
        (s) => s.code.trim().toLowerCase() === input.code.trim().toLowerCase()
      );
      if (duplicateCode) {
        return { ok: false, message: `Subject code "${input.code}" already exists.` };
      }
      const newSub: Subject = { ...input, id: makeId('sub') };
      updateDb((prev) => ({ ...prev, subjects: [...prev.subjects, newSub] }));
      notify('success', `Created subject ${newSub.code} - ${newSub.title}.`);
      return { ok: true, message: 'Subject created.' };
    },
    [db.subjects, notify, updateDb]
  );

  const updateSubject = useCallback(
    (subject: Subject): ActionResult => {
      updateDb((prev) => ({
        ...prev,
        subjects: prev.subjects.map((s) => (s.id === subject.id ? subject : s)),
      }));
      notify('success', `Updated subject ${subject.code}.`);
      return { ok: true, message: 'Subject updated.' };
    },
    [notify, updateDb]
  );

  const deleteSubject = useCallback(
    (subjectId: string): ActionResult => {
      updateDb((prev) => ({
        ...prev,
        subjects: prev.subjects.filter((s) => s.id !== subjectId),
        enrollments: prev.enrollments.filter((e) => e.subjectId !== subjectId),
        schedules: prev.schedules.filter((s) => s.subjectId !== subjectId),
        attendance: prev.attendance.filter((a) => a.subjectId !== subjectId),
        teachers: prev.teachers.map((t) => ({
          ...t,
          assignedSubjectIds: t.assignedSubjectIds.filter((id) => id !== subjectId),
        })),
      }));
      notify('warning', 'Subject and related enrollments/schedules removed.');
      return { ok: true, message: 'Subject deleted.' };
    },
    [notify, updateDb]
  );

  // Class CRUD
  const addClassSection = useCallback(
    (input: Omit<ClassSection, 'id'>): ActionResult => {
      const duplicateName = db.classes.some(
        (c) => c.name.trim().toLowerCase() === input.name.trim().toLowerCase()
      );
      if (duplicateName) {
        return { ok: false, message: `Class/Section "${input.name}" already exists.` };
      }
      const newCls: ClassSection = { ...input, id: makeId('cls') };
      updateDb((prev) => ({ ...prev, classes: [...prev.classes, newCls] }));
      notify('success', `Created class section ${newCls.name}.`);
      return { ok: true, message: 'Class section created.' };
    },
    [db.classes, notify, updateDb]
  );

  const updateClassSection = useCallback(
    (cls: ClassSection): ActionResult => {
      updateDb((prev) => ({
        ...prev,
        classes: prev.classes.map((c) => (c.id === cls.id ? cls : c)),
      }));
      notify('success', `Updated class section ${cls.name}.`);
      return { ok: true, message: 'Class section updated.' };
    },
    [notify, updateDb]
  );

  const deleteClassSection = useCallback(
    (classId: string): ActionResult => {
      const hasStudents = db.students.some((s) => s.classId === classId);
      if (hasStudents) {
        return {
          ok: false,
          message: 'Cannot delete a class section with assigned students. Reassign students first.',
        };
      }
      updateDb((prev) => ({
        ...prev,
        classes: prev.classes.filter((c) => c.id !== classId),
        enrollments: prev.enrollments.filter((e) => e.classId !== classId),
        schedules: prev.schedules.filter((s) => s.classId !== classId),
        attendance: prev.attendance.filter((a) => a.classId !== classId),
      }));
      notify('warning', 'Class section deleted.');
      return { ok: true, message: 'Class section removed.' };
    },
    [db.students, notify, updateDb]
  );

  // Enrollment CRUD
  const enrollStudent = useCallback(
    (studentId: string, classId: string, subjectId: string): ActionResult => {
      if (hasDuplicateEnrollment(db.enrollments, studentId, classId, subjectId)) {
        return {
          ok: false,
          message: 'Duplicate enrollment prevented: student is already enrolled in this subject for the selected class.',
        };
      }
      const newEnr = {
        id: makeId('enr'),
        studentId,
        classId,
        subjectId,
        enrolledAt: getTodayIsoDate(),
      };
      updateDb((prev) => ({ ...prev, enrollments: [newEnr, ...prev.enrollments] }));
      notify('success', 'Student enrolled in subject successfully.');
      return { ok: true, message: 'Enrollment created.' };
    },
    [db.enrollments, notify, updateDb]
  );

  const bulkEnrollClassStudents = useCallback(
    (classId: string, subjectId: string): ActionResult => {
      const classStudents = db.students.filter((s) => s.classId === classId);
      if (classStudents.length === 0) {
        return { ok: false, message: 'No students belong to the selected class section.' };
      }
      const toAdd = classStudents
        .filter((s) => !hasDuplicateEnrollment(db.enrollments, s.id, classId, subjectId))
        .map((s) => ({
          id: makeId('enr'),
          studentId: s.id,
          classId,
          subjectId,
          enrolledAt: getTodayIsoDate(),
        }));

      if (toAdd.length === 0) {
        return {
          ok: false,
          message: 'All students in this class section are already enrolled in the selected subject.',
        };
      }

      updateDb((prev) => ({ ...prev, enrollments: [...toAdd, ...prev.enrollments] }));
      notify('success', `Enrolled ${toAdd.length} student(s) in subject.`);
      return { ok: true, message: `Enrolled ${toAdd.length} student(s).` };
    },
    [db.enrollments, db.students, notify, updateDb]
  );

  const unenrollStudent = useCallback(
    (enrollmentId: string): ActionResult => {
      updateDb((prev) => ({
        ...prev,
        enrollments: prev.enrollments.filter((e) => e.id !== enrollmentId),
      }));
      notify('info', 'Student unenrolled from subject.');
      return { ok: true, message: 'Unenrolled successfully.' };
    },
    [notify, updateDb]
  );

  // Schedule CRUD with conflict check
  const addSchedule = useCallback(
    (input: Omit<ScheduleSlot, 'id'>): ActionResult => {
      const conflicts = detectScheduleConflicts(
        input,
        db.schedules,
        db.teachers,
        db.classes,
        db.subjects
      );
      if (conflicts.length > 0) {
        return {
          ok: false,
          message: conflicts[0].message,
          conflicts,
        };
      }
      const newSlot: ScheduleSlot = { ...input, id: makeId('sch') };
      updateDb((prev) => ({ ...prev, schedules: [...prev.schedules, newSlot] }));
      notify('success', 'Class schedule created with zero conflicts.');
      return { ok: true, message: 'Schedule added successfully.' };
    },
    [db.classes, db.schedules, db.subjects, db.teachers, notify, updateDb]
  );

  const updateSchedule = useCallback(
    (slot: ScheduleSlot): ActionResult => {
      const conflicts = detectScheduleConflicts(
        slot,
        db.schedules,
        db.teachers,
        db.classes,
        db.subjects
      );
      if (conflicts.length > 0) {
        return {
          ok: false,
          message: conflicts[0].message,
          conflicts,
        };
      }
      updateDb((prev) => ({
        ...prev,
        schedules: prev.schedules.map((s) => (s.id === slot.id ? slot : s)),
      }));
      notify('success', 'Schedule updated cleanly.');
      return { ok: true, message: 'Schedule updated.' };
    },
    [db.classes, db.schedules, db.subjects, db.teachers, notify, updateDb]
  );

  const deleteSchedule = useCallback(
    (slotId: string): ActionResult => {
      updateDb((prev) => ({
        ...prev,
        schedules: prev.schedules.filter((s) => s.id !== slotId),
      }));
      notify('warning', 'Schedule slot deleted.');
      return { ok: true, message: 'Schedule removed.' };
    },
    [notify, updateDb]
  );

  // Attendance batch save/update
  const saveAttendanceBatch = useCallback(
    (
      classId: string,
      subjectId: string,
      date: string,
      entries: { studentId: string; status: AttendanceStatus }[]
    ): ActionResult => {
      if (entries.length === 0) {
        return { ok: false, message: 'No enrolled students to mark attendance for.' };
      }
      const markedBy = session?.displayName ?? 'Dr. Zaigham Mushtaq';
      const nowStamp = getTodayIsoDate();

      updateDb((prev) => {
        const entryMap = new Map(entries.map((e) => [e.studentId, e.status]));
        // Remove existing records for this class + subject + date + studentId to avoid duplicates
        const remaining = prev.attendance.filter(
          (rec) =>
            !(
              rec.classId === classId &&
              rec.subjectId === subjectId &&
              rec.date === date &&
              entryMap.has(rec.studentId)
            )
        );
        const newRecords: AttendanceRecord[] = entries.map((e) => ({
          id: makeId('att'),
          classId,
          subjectId,
          studentId: e.studentId,
          date,
          status: e.status,
          markedBy,
          updatedAt: nowStamp,
        }));
        return {
          ...prev,
          attendance: [...newRecords, ...remaining],
        };
      });

      notify(
        'success',
        `Saved attendance for ${entries.length} student(s) on ${date}.`
      );
      return { ok: true, message: 'Attendance saved.' };
    },
    [notify, session?.displayName, updateDb]
  );

  return (
    <CmsContext.Provider
      value={{
        db,
        session,
        hydrated,
        toasts,
        dismissToast,
        notify,
        loginWithCredentials,
        loginWithDemoAccount,
        logout,
        resetDemoData,
        addStudent,
        updateStudent,
        deleteStudent,
        addTeacher,
        updateTeacher,
        deleteTeacher,
        addSubject,
        updateSubject,
        deleteSubject,
        addClassSection,
        updateClassSection,
        deleteClassSection,
        enrollStudent,
        bulkEnrollClassStudents,
        unenrollStudent,
        addSchedule,
        updateSchedule,
        deleteSchedule,
        saveAttendanceBatch,
      }}
    >
      {children}
    </CmsContext.Provider>
  );
}

export function useCms(): CmsContextValue {
  const ctx = useContext(CmsContext);
  if (!ctx) {
    throw new Error('useCms must be used within a CmsProvider.');
  }
  return ctx;
}
