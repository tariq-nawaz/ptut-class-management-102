'use client';

import React from 'react';
import { useCms } from '@/context/CmsContext';
import {
  computeAttendancePercentage,
  exportToCsv,
  formatTime12h,
  getStudentSubjectSummaries,
  LOW_ATTENDANCE_THRESHOLD,
  WEEK_DAYS,
} from '@/lib/cmsLogic';
import { Student } from '@/types/cms';

interface StudentDashboardProps {
  student: Student;
  onNavigate: (tab: string) => void;
}

export default function StudentDashboard({
  student,
  onNavigate,
}: StudentDashboardProps) {
  const { db } = useCms();

  const studentClass = db.classes.find((c) => c.id === student.classId);
  const studentEnrollments = db.enrollments.filter((e) => e.studentId === student.id);
  const enrolledSubjectIds = new Set(studentEnrollments.map((e) => e.subjectId));

  const personalSchedules = db.schedules
    .filter(
      (s) => s.classId === student.classId && enrolledSubjectIds.has(s.subjectId)
    )
    .sort((a, b) => {
      const dayDiff = WEEK_DAYS.indexOf(a.day) - WEEK_DAYS.indexOf(b.day);
      if (dayDiff !== 0) return dayDiff;
      return a.startTime.localeCompare(b.startTime);
    });

  const subjectSummaries = getStudentSubjectSummaries(student.id, db);
  const lowAttendanceSubjects = subjectSummaries.filter((s) => s.isLowAttendance);

  const studentAttendance = db.attendance
    .filter((a) => a.studentId === student.id)
    .sort((a, b) => b.date.localeCompare(a.date));

  const overallPercentage = computeAttendancePercentage(studentAttendance);
  const subjectMap = new Map(db.subjects.map((s) => [s.id, s]));
  const teacherMap = new Map(db.teachers.map((t) => [t.id, t]));

  const handleExportSummary = () => {
    exportToCsv(
      `${student.rollNo}-academic-summary.csv`,
      ['Subject Code', 'Subject Title', 'Credits', 'Classes Held', 'Present', 'Late', 'Absent', 'Attendance %', 'Alert'],
      subjectSummaries.map((item) => [
        item.subject.code,
        item.subject.title,
        item.subject.creditHours,
        item.totalClasses,
        item.present,
        item.late,
        item.absent,
        `${item.percentage}%`,
        item.isLowAttendance ? `Below ${LOW_ATTENDANCE_THRESHOLD}%` : 'Good Standing',
      ])
    );
  };

  return (
    <div className="d-flex flex-column gap-4">
      {/* Header Banner */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h1 className="h4 fw-bold mb-1">Welcome, {student.name}</h1>
          <div className="text-muted small">
            Roll No: <strong className="text-dark">{student.rollNo}</strong> · Section:{' '}
            <strong className="text-dark">{studentClass?.name ?? 'N/A'}</strong> ·{' '}
            {student.semester}
          </div>
        </div>
        <div className="d-flex gap-2 no-print">
          <button
            type="button"
            className="btn btn-sm btn-outline-primary"
            onClick={handleExportSummary}
          >
            <i className="bi bi-download me-1" />
            Export Summary CSV
          </button>
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={() => window.print()}
          >
            <i className="bi bi-printer me-1" />
            Print Report
          </button>
        </div>
      </div>

      {/* Low Attendance Alert */}
      {lowAttendanceSubjects.length > 0 && (
        <div
          className="alert alert-warning border-warning d-flex align-items-start gap-3 mb-0 shadow-sm"
          role="alert"
        >
          <i className="bi bi-exclamation-triangle-fill fs-4 text-warning-emphasis mt-1" />
          <div className="flex-grow-1">
            <div className="fw-bold">
              Low-Attendance Warning ({lowAttendanceSubjects.length}{' '}
              {lowAttendanceSubjects.length === 1 ? 'Subject' : 'Subjects'} Below{' '}
              {LOW_ATTENDANCE_THRESHOLD}%)
            </div>
            <div className="small mt-1">
              Please attend upcoming sessions regularly to meet PTUT minimum attendance eligibility:{' '}
              {lowAttendanceSubjects.map((s, idx) => (
                <span key={s.subject.id}>
                  {idx > 0 ? ', ' : ''}
                  <strong>
                    {s.subject.code} ({s.percentage}%)
                  </strong>
                </span>
              ))}
              .
            </div>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-warning fw-semibold flex-shrink-0 no-print"
            onClick={() => onNavigate('attendance')}
          >
            Review Records
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="row g-3">
        <div className="col-sm-6 col-xl-3">
          <div className="ptut-stat-card p-3 h-100 d-flex align-items-center gap-3">
            <div className="ptut-icon-pill bg-primary-subtle text-primary">
              <i className="bi bi-book" />
            </div>
            <div>
              <div className="text-muted small">Enrolled Subjects</div>
              <div className="h4 fw-bold mb-0">{enrolledSubjectIds.size}</div>
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="ptut-stat-card p-3 h-100 d-flex align-items-center gap-3">
            <div className="ptut-icon-pill bg-info-subtle text-info-emphasis">
              <i className="bi bi-calendar-week" />
            </div>
            <div>
              <div className="text-muted small">Weekly Classes</div>
              <div className="h4 fw-bold mb-0">{personalSchedules.length}</div>
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="ptut-stat-card p-3 h-100 d-flex align-items-center gap-3">
            <div
              className={`ptut-icon-pill ${
                overallPercentage >= LOW_ATTENDANCE_THRESHOLD
                  ? 'bg-success-subtle text-success'
                  : 'bg-danger-subtle text-danger'
              }`}
            >
              <i className="bi bi-check2-circle" />
            </div>
            <div>
              <div className="text-muted small">Overall Attendance</div>
              <div className="h4 fw-bold mb-0">{overallPercentage}%</div>
            </div>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3">
          <div className="ptut-stat-card p-3 h-100 d-flex align-items-center gap-3">
            <div
              className={`ptut-icon-pill ${
                lowAttendanceSubjects.length > 0
                  ? 'bg-warning-subtle text-warning-emphasis'
                  : 'bg-success-subtle text-success'
              }`}
            >
              <i className="bi bi-bell" />
            </div>
            <div>
              <div className="text-muted small">Low-Attendance Alerts</div>
              <div className="h4 fw-bold mb-0">{lowAttendanceSubjects.length}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Subject Attendance Progress & Recent Activity */}
      <div className="row g-4">
        <div className="col-lg-6">
          <div className="ptut-card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h2 className="h6 fw-bold mb-0">Subject-Wise Attendance Overview</h2>
              <button
                type="button"
                className="btn btn-sm btn-link text-decoration-none p-0 no-print"
                onClick={() => onNavigate('attendance')}
              >
                Full Details <i className="bi bi-arrow-right" />
              </button>
            </div>

            {subjectSummaries.length === 0 ? (
              <div className="text-muted small">No enrolled subjects yet.</div>
            ) : (
              <div className="d-flex flex-column gap-3">
                {subjectSummaries.map((item) => (
                  <div key={item.subject.id}>
                    <div className="d-flex justify-content-between align-items-center small mb-1">
                      <span className="fw-semibold">
                        {item.subject.code} · {item.subject.title}
                      </span>
                      <span
                        className={`fw-bold ${
                          item.isLowAttendance ? 'text-danger' : 'text-success'
                        }`}
                      >
                        {item.percentage}%
                      </span>
                    </div>
                    <div className="progress" style={{ height: 8 }}>
                      <div
                        className={`progress-bar ${
                          item.isLowAttendance ? 'bg-danger' : 'bg-success'
                        }`}
                        style={{ width: `${Math.min(100, item.percentage)}%` }}
                      />
                    </div>
                    <div className="d-flex justify-content-between text-muted mt-1" style={{ fontSize: '0.75rem' }}>
                      <span>
                        Present: {item.present} · Late: {item.late} · Absent: {item.absent}
                      </span>
                      {item.isLowAttendance && (
                        <span className="text-danger fw-semibold">Below {LOW_ATTENDANCE_THRESHOLD}%</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="col-lg-6">
          <div className="ptut-card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h2 className="h6 fw-bold mb-0">Recent Attendance Status</h2>
              <span className="badge bg-light text-dark border">
                Latest {Math.min(6, studentAttendance.length)} Sessions
              </span>
            </div>

            {studentAttendance.length === 0 ? (
              <div className="text-muted small">No attendance sessions recorded yet.</div>
            ) : (
              <div className="table-responsive">
                <table className="table table-sm ptut-table mb-0">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Subject</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {studentAttendance.slice(0, 6).map((rec) => {
                      const sub = subjectMap.get(rec.subjectId);
                      const badgeCls =
                        rec.status === 'Present'
                          ? 'bg-success-subtle text-success'
                          : rec.status === 'Late'
                            ? 'bg-warning-subtle text-warning-emphasis'
                            : 'bg-danger-subtle text-danger';
                      return (
                        <tr key={rec.id}>
                          <td className="font-monospace small">{rec.date}</td>
                          <td>
                            <div className="fw-semibold small">{sub?.code}</div>
                            <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                              {sub?.title}
                            </div>
                          </td>
                          <td>
                            <span className={`badge ${badgeCls}`}>{rec.status}</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Upcoming Weekly Timetable Snapshot */}
      <div className="ptut-card p-4">
        <div className="d-flex align-items-center justify-content-between mb-3">
          <h2 className="h6 fw-bold mb-0">Personal Class Timetable Snapshot</h2>
          <button
            type="button"
            className="btn btn-sm btn-link text-decoration-none p-0 no-print"
            onClick={() => onNavigate('timetable')}
          >
            Open Full Timetable <i className="bi bi-arrow-right" />
          </button>
        </div>

        <div className="table-responsive">
          <table className="table table-hover ptut-table mb-0">
            <thead>
              <tr>
                <th>Day</th>
                <th>Time Slot</th>
                <th>Subject</th>
                <th>Instructor</th>
                <th>Room / Lab</th>
              </tr>
            </thead>
            <tbody>
              {personalSchedules.slice(0, 5).map((slot) => {
                const sub = subjectMap.get(slot.subjectId);
                const tch = teacherMap.get(slot.teacherId);
                return (
                  <tr key={slot.id}>
                    <td className="fw-semibold">{slot.day}</td>
                    <td className="text-nowrap">
                      {formatTime12h(slot.startTime)} – {formatTime12h(slot.endTime)}
                    </td>
                    <td>
                      <span className="badge ptut-badge-teal me-2">{sub?.code}</span>
                      <span>{sub?.title}</span>
                    </td>
                    <td>{tch?.name ?? 'TBA'}</td>
                    <td>
                      <span className="badge bg-light text-dark border">
                        <i className="bi bi-geo-alt me-1" />
                        {slot.room}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {personalSchedules.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center text-muted py-3">
                    No scheduled classes found for your enrolled subjects.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
