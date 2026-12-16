'use client';

import React from 'react';
import { useCms } from '@/context/CmsContext';
import {
  computeAttendancePercentage,
  formatTime12h,
  getLatestAttendanceDate,
  getStudentSubjectSummaries,
  getTodayIsoDate,
  LOW_ATTENDANCE_THRESHOLD,
} from '@/lib/cmsLogic';

export default function AdminDashboard({
  onNavigate,
}: {
  onNavigate: (tab: string) => void;
}) {
  const { db } = useCms();

  const today = getTodayIsoDate();
  const todayRecords = db.attendance.filter((a) => a.date === today);
  const referenceDate =
    todayRecords.length > 0 ? today : getLatestAttendanceDate(db.attendance);
  const activeDateRecords =
    todayRecords.length > 0
      ? todayRecords
      : db.attendance.filter((a) => a.date === referenceDate);

  const todayAttendanceRate = computeAttendancePercentage(activeDateRecords);

  const subjectMap = new Map(db.subjects.map((s) => [s.id, s]));
  const classMap = new Map(db.classes.map((c) => [c.id, c]));
  const teacherMap = new Map(db.teachers.map((t) => [t.id, t]));

  const lowAttendanceWatchlist = db.students
    .map((student) => {
      const summaries = getStudentSubjectSummaries(student.id, db);
      const lowSubjects = summaries.filter((s) => s.isLowAttendance);
      const allStudentAtt = db.attendance.filter((a) => a.studentId === student.id);
      return {
        student,
        lowSubjects,
        overall: computeAttendancePercentage(allStudentAtt),
      };
    })
    .filter((item) => item.lowSubjects.length > 0);

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h1 className="h4 fw-bold mb-1">Admin &amp; Faculty Operations Dashboard</h1>
          <div className="text-muted small">
            PTUT Department of Software Engineering Technology · Academic Overview
          </div>
        </div>
        <div className="d-flex flex-wrap gap-2 no-print">
          <button
            type="button"
            className="btn btn-sm btn-outline-primary"
            onClick={() => onNavigate('scheduling')}
          >
            <i className="bi bi-calendar-plus me-1" />
            Manage Schedules
          </button>
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={() => onNavigate('attendance')}
          >
            <i className="bi bi-check2-square me-1" />
            Mark Attendance
          </button>
        </div>
      </div>

      {/* 6 KPI Summary Cards */}
      <div className="row g-3">
        <div className="col-6 col-md-4 col-xl-2">
          <div
            className="ptut-stat-card p-3 h-100"
            role="button"
            onClick={() => onNavigate('students')}
          >
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-muted small fw-semibold">Students</span>
              <i className="bi bi-people-fill text-primary fs-5" />
            </div>
            <div className="h3 fw-bold mb-0">{db.students.length}</div>
            <div className="small text-muted">
              {db.students.filter((s) => s.status === 'Active').length} Active
            </div>
          </div>
        </div>

        <div className="col-6 col-md-4 col-xl-2">
          <div
            className="ptut-stat-card p-3 h-100"
            role="button"
            onClick={() => onNavigate('teachers')}
          >
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-muted small fw-semibold">Teachers</span>
              <i className="bi bi-person-workspace text-info-emphasis fs-5" />
            </div>
            <div className="h3 fw-bold mb-0">{db.teachers.length}</div>
            <div className="small text-muted">SET Faculty</div>
          </div>
        </div>

        <div className="col-6 col-md-4 col-xl-2">
          <div
            className="ptut-stat-card p-3 h-100"
            role="button"
            onClick={() => onNavigate('academics')}
          >
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-muted small fw-semibold">Subjects</span>
              <i className="bi bi-journal-code text-success fs-5" />
            </div>
            <div className="h3 fw-bold mb-0">{db.subjects.length}</div>
            <div className="small text-muted">{db.enrollments.length} Enrollments</div>
          </div>
        </div>

        <div className="col-6 col-md-4 col-xl-2">
          <div
            className="ptut-stat-card p-3 h-100"
            role="button"
            onClick={() => onNavigate('academics')}
          >
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-muted small fw-semibold">Classes</span>
              <i className="bi bi-diagram-3-fill text-warning-emphasis fs-5" />
            </div>
            <div className="h3 fw-bold mb-0">{db.classes.length}</div>
            <div className="small text-muted">Active Sections</div>
          </div>
        </div>

        <div className="col-6 col-md-4 col-xl-2">
          <div
            className="ptut-stat-card p-3 h-100"
            role="button"
            onClick={() => onNavigate('scheduling')}
          >
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-muted small fw-semibold">Schedules</span>
              <i className="bi bi-calendar3 text-primary fs-5" />
            </div>
            <div className="h3 fw-bold mb-0">{db.schedules.length}</div>
            <div className="small text-muted">Weekly Slots</div>
          </div>
        </div>

        <div className="col-6 col-md-4 col-xl-2">
          <div
            className="ptut-stat-card p-3 h-100"
            role="button"
            onClick={() => onNavigate('attendance')}
          >
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-muted small fw-semibold">Today&apos;s Rate</span>
              <i className="bi bi-clipboard2-pulse-fill text-success fs-5" />
            </div>
            <div className="h3 fw-bold mb-0 text-success">
              {activeDateRecords.length > 0 ? `${todayAttendanceRate}%` : 'N/A'}
            </div>
            <div className="small text-muted">{activeDateRecords.length} Logs ({referenceDate})</div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* Low Attendance Watchlist */}
        <div className="col-lg-6">
          <div className="ptut-card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h2 className="h6 fw-bold mb-0">
                <i className="bi bi-exclamation-triangle-fill text-warning me-2" />
                Low-Attendance Watchlist (&lt;{LOW_ATTENDANCE_THRESHOLD}%)
              </h2>
              <button
                type="button"
                className="btn btn-sm btn-link text-decoration-none p-0 no-print"
                onClick={() => onNavigate('reports')}
              >
                Open Reports
              </button>
            </div>

            {lowAttendanceWatchlist.length === 0 ? (
              <div className="alert alert-success small mb-0">
                All students are currently above the {LOW_ATTENDANCE_THRESHOLD}% attendance threshold.
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-sm ptut-table mb-0">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Section</th>
                      <th>Flagged Subjects</th>
                      <th>Overall</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lowAttendanceWatchlist.map(({ student, lowSubjects, overall }) => (
                      <tr key={student.id}>
                        <td>
                          <div className="fw-semibold">{student.name}</div>
                          <div className="small text-muted">{student.rollNo}</div>
                        </td>
                        <td>{classMap.get(student.classId)?.name}</td>
                        <td>
                          {lowSubjects.map((ls) => (
                            <span
                              key={ls.subject.id}
                              className="badge bg-danger-subtle text-danger me-1"
                            >
                              {ls.subject.code}: {ls.percentage}%
                            </span>
                          ))}
                        </td>
                        <td className="fw-bold">{overall}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Section Enrollment & Attendance Summary */}
        <div className="col-lg-6">
          <div className="ptut-card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h2 className="h6 fw-bold mb-0">Class Sections Overview</h2>
              <button
                type="button"
                className="btn btn-sm btn-link text-decoration-none p-0 no-print"
                onClick={() => onNavigate('academics')}
              >
                Manage Sections
              </button>
            </div>

            <div className="table-responsive">
              <table className="table table-sm ptut-table mb-0">
                <thead>
                  <tr>
                    <th>Section</th>
                    <th>Semester</th>
                    <th className="text-center">Students</th>
                    <th className="text-center">Weekly Slots</th>
                    <th>Avg Attendance</th>
                  </tr>
                </thead>
                <tbody>
                  {db.classes.map((cls) => {
                    const studentCount = db.students.filter((s) => s.classId === cls.id).length;
                    const slotCount = db.schedules.filter((s) => s.classId === cls.id).length;
                    const clsAtt = db.attendance.filter((a) => a.classId === cls.id);
                    const pct = clsAtt.length > 0 ? `${computeAttendancePercentage(clsAtt)}%` : '—';
                    return (
                      <tr key={cls.id}>
                        <td>
                          <div className="fw-semibold">{cls.name}</div>
                          <div className="small text-muted">{cls.shift}</div>
                        </td>
                        <td>{cls.semester}</td>
                        <td className="text-center fw-semibold">{studentCount}</td>
                        <td className="text-center">{slotCount}</td>
                        <td>
                          <span className="badge ptut-badge-teal">{pct}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Active Schedule Preview */}
      <div className="ptut-card p-4">
        <div className="d-flex align-items-center justify-content-between mb-3">
          <h2 className="h6 fw-bold mb-0">Active Timetable Snapshot</h2>
          <button
            type="button"
            className="btn btn-sm btn-link text-decoration-none p-0 no-print"
            onClick={() => onNavigate('scheduling')}
          >
            View All {db.schedules.length} Schedules <i className="bi bi-arrow-right" />
          </button>
        </div>
        <div className="table-responsive">
          <table className="table table-hover ptut-table mb-0">
            <thead>
              <tr>
                <th>Day</th>
                <th>Time</th>
                <th>Class</th>
                <th>Subject</th>
                <th>Teacher</th>
                <th>Room / Lab</th>
              </tr>
            </thead>
            <tbody>
              {db.schedules.slice(0, 6).map((slot) => (
                <tr key={slot.id}>
                  <td className="fw-semibold">{slot.day}</td>
                  <td className="text-nowrap">
                    {formatTime12h(slot.startTime)} – {formatTime12h(slot.endTime)}
                  </td>
                  <td>{classMap.get(slot.classId)?.name}</td>
                  <td>
                    <span className="badge ptut-badge-teal me-1">
                      {subjectMap.get(slot.subjectId)?.code}
                    </span>
                    {subjectMap.get(slot.subjectId)?.title}
                  </td>
                  <td>{teacherMap.get(slot.teacherId)?.name}</td>
                  <td>{slot.room}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
