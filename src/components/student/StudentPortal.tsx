'use client';

import React, { useState } from 'react';
import { useCms } from '@/context/CmsContext';
import { getStudentSubjectSummaries } from '@/lib/cmsLogic';
import AppShell, { NavItem } from '@/components/AppShell';
import StudentDashboard from './StudentDashboard';
import StudentTimetable from './StudentTimetable';
import StudentAttendance from './StudentAttendance';
import StudentProfile from './StudentProfile';

export default function StudentPortal() {
  const { db, session, logout } = useCms();
  const [activeTab, setActiveTab] = useState('dashboard');

  const student =
    db.students.find((s) => s.id === session?.studentId) ?? db.students[0];

  if (!student) {
    return (
      <div className="container py-5 text-center">
        <div className="alert alert-danger">
          Student record not found. Please sign in again.
        </div>
        <button type="button" className="btn btn-primary" onClick={logout}>
          Back to Sign In
        </button>
      </div>
    );
  }

  const summaries = getStudentSubjectSummaries(student.id, db);
  const lowCount = summaries.filter((s) => s.isLowAttendance).length;

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: 'bi-speedometer2' },
    { id: 'timetable', label: 'Class Timetable', icon: 'bi-calendar3' },
    {
      id: 'attendance',
      label: 'Attendance Records',
      icon: 'bi-clipboard-check',
      badge: lowCount > 0 ? lowCount : undefined,
    },
    { id: 'profile', label: 'Profile & Enrollment', icon: 'bi-person-vcard' },
  ];

  return (
    <AppShell
      portalTitle="Student Portal"
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
    >
      {activeTab === 'dashboard' && (
        <StudentDashboard student={student} onNavigate={setActiveTab} />
      )}
      {activeTab === 'timetable' && <StudentTimetable student={student} />}
      {activeTab === 'attendance' && <StudentAttendance student={student} />}
      {activeTab === 'profile' && <StudentProfile student={student} />}
    </AppShell>
  );
}
