'use client';

import React, { useState } from 'react';
import AppShell, { NavItem } from '@/components/AppShell';
import AdminDashboard from './AdminDashboard';
import StudentManager from './StudentManager';
import TeacherManager from './TeacherManager';
import SubjectClassManager from './SubjectClassManager';
import ScheduleManager from './ScheduleManager';
import AttendanceManager from './AttendanceManager';
import ReportsManager from './ReportsManager';

export default function AdminPortal() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: 'bi-speedometer2' },
    { id: 'students', label: 'Students', icon: 'bi-people-fill' },
    { id: 'teachers', label: 'Teachers', icon: 'bi-person-workspace' },
    { id: 'academics', label: 'Subjects & Classes', icon: 'bi-journal-bookmark-fill' },
    { id: 'scheduling', label: 'Class Scheduling', icon: 'bi-calendar-week' },
    { id: 'attendance', label: 'Attendance', icon: 'bi-check2-square' },
    { id: 'reports', label: 'Reports & Search', icon: 'bi-file-earmark-bar-graph' },
  ];

  return (
    <AppShell
      portalTitle="Admin / Teacher Portal"
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
    >
      {activeTab === 'dashboard' && <AdminDashboard onNavigate={setActiveTab} />}
      {activeTab === 'students' && <StudentManager />}
      {activeTab === 'teachers' && <TeacherManager />}
      {activeTab === 'academics' && <SubjectClassManager />}
      {activeTab === 'scheduling' && <ScheduleManager />}
      {activeTab === 'attendance' && <AttendanceManager />}
      {activeTab === 'reports' && <ReportsManager />}
    </AppShell>
  );
}
