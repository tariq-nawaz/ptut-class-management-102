'use client';

import React, { useMemo, useState } from 'react';
import { useCms } from '@/context/CmsContext';
import {
  computeAttendancePercentage,
  exportToCsv,
  formatTime12h,
  LOW_ATTENDANCE_THRESHOLD,
  WEEK_DAYS,
} from '@/lib/cmsLogic';

type ReportKind = 'attendance' | 'enrollment' | 'schedule';

export default function ReportsManager() {
  const { db } = useCms();

  const [reportType, setReportType] = useState<ReportKind>('attendance');
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('ALL');
  const [subjectFilter, setSubjectFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const studentMap = useMemo(
    () => new Map(db.students.map((s) => [s.id, s])),
    [db.students]
  );
  const classMap = useMemo(
    () => new Map(db.classes.map((c) => [c.id, c])),
    [db.classes]
  );
  const subjectMap = useMemo(
    () => new Map(db.subjects.map((s) => [s.id, s])),
    [db.subjects]
  );
  const teacherMap = useMemo(
    () => new Map(db.teachers.map((t) => [t.id, t])),
    [db.teachers]
  );

  // Filtered Attendance Report Rows
  const attendanceRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return db.attendance
      .filter((a) => (classFilter === 'ALL' ? true : a.classId === classFilter))
      .filter((a) => (subjectFilter === 'ALL' ? true : a.subjectId === subjectFilter))
      .filter((a) => (statusFilter === 'ALL' ? true : a.status === statusFilter))
      .filter((a) => {
        if (!q) return true;
        const st = studentMap.get(a.studentId);
        const sub = subjectMap.get(a.subjectId);
        return (
          st?.name.toLowerCase().includes(q) ||
          st?.rollNo.toLowerCase().includes(q) ||
          sub?.code.toLowerCase().includes(q) ||
          a.date.includes(q)
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [
    classFilter,
    db.attendance,
    search,
    statusFilter,
    studentMap,
    subjectFilter,
    subjectMap,
  ]);

  // Filtered Enrollment Report Rows
  const enrollmentRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return db.enrollments
      .filter((e) => (classFilter === 'ALL' ? true : e.classId === classFilter))
      .filter((e) => (subjectFilter === 'ALL' ? true : e.subjectId === subjectFilter))
      .filter((e) => {
        if (!q) return true;
        const st = studentMap.get(e.studentId);
        const sub = subjectMap.get(e.subjectId);
        const cls = classMap.get(e.classId);
        return (
          st?.name.toLowerCase().includes(q) ||
          st?.rollNo.toLowerCase().includes(q) ||
          sub?.code.toLowerCase().includes(q) ||
          sub?.title.toLowerCase().includes(q) ||
          cls?.name.toLowerCase().includes(q)
        );
      });
  }, [
    classFilter,
    classMap,
    db.enrollments,
    search,
    studentMap,
    subjectFilter,
    subjectMap,
  ]);

  // Filtered Schedule Report Rows
  const scheduleRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return db.schedules
      .filter((s) => (classFilter === 'ALL' ? true : s.classId === classFilter))
      .filter((s) => (subjectFilter === 'ALL' ? true : s.subjectId === subjectFilter))
      .filter((s) => {
        if (!q) return true;
        const sub = subjectMap.get(s.subjectId);
        const tch = teacherMap.get(s.teacherId);
        const cls = classMap.get(s.classId);
        return (
          sub?.code.toLowerCase().includes(q) ||
          sub?.title.toLowerCase().includes(q) ||
          tch?.name.toLowerCase().includes(q) ||
          cls?.name.toLowerCase().includes(q) ||
          s.room.toLowerCase().includes(q) ||
          s.day.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const d = WEEK_DAYS.indexOf(a.day) - WEEK_DAYS.indexOf(b.day);
        if (d !== 0) return d;
        return a.startTime.localeCompare(b.startTime);
      });
  }, [
    classFilter,
    classMap,
    db.schedules,
    search,
    subjectFilter,
    subjectMap,
    teacherMap,
  ]);

  const handleExportCsv = () => {
    if (reportType === 'attendance') {
      exportToCsv(
        'ptut-attendance-report.csv',
        ['Date', 'Roll No', 'Student', 'Class', 'Subject Code', 'Subject', 'Status', 'Marked By'],
        attendanceRows.map((r) => [
          r.date,
          studentMap.get(r.studentId)?.rollNo ?? '',
          studentMap.get(r.studentId)?.name ?? '',
          classMap.get(r.classId)?.name ?? '',
          subjectMap.get(r.subjectId)?.code ?? '',
          subjectMap.get(r.subjectId)?.title ?? '',
          r.status,
          r.markedBy,
        ])
      );
      return;
    }

    if (reportType === 'enrollment') {
      exportToCsv(
        'ptut-enrollment-report.csv',
        ['Roll No', 'Student Name', 'Class/Section', 'Subject Code', 'Subject Title', 'Credits', 'Enrolled On'],
        enrollmentRows.map((e) => {
          const sub = subjectMap.get(e.subjectId);
          return [
            studentMap.get(e.studentId)?.rollNo ?? '',
            studentMap.get(e.studentId)?.name ?? '',
            classMap.get(e.classId)?.name ?? '',
            sub?.code ?? '',
            sub?.title ?? '',
            sub?.creditHours ?? 0,
            e.enrolledAt,
          ];
        })
      );
      return;
    }

    exportToCsv(
      'ptut-schedule-report.csv',
      ['Day', 'Start Time', 'End Time', 'Class/Section', 'Subject Code', 'Subject Title', 'Teacher', 'Room/Lab'],
      scheduleRows.map((s) => [
        s.day,
        formatTime12h(s.startTime),
        formatTime12h(s.endTime),
        classMap.get(s.classId)?.name ?? '',
        subjectMap.get(s.subjectId)?.code ?? '',
        subjectMap.get(s.subjectId)?.title ?? '',
        teacherMap.get(s.teacherId)?.name ?? '',
        s.room,
      ])
    );
  };

  const filteredAttRate = computeAttendancePercentage(attendanceRows);

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h1 className="h4 fw-bold mb-1">Reports, Analytics &amp; Search</h1>
          <div className="text-muted small">
            Filterable attendance, enrollment, and schedule reports with print and CSV export
          </div>
        </div>
        <div className="d-flex gap-2 no-print">
          <button
            type="button"
            className="btn btn-sm btn-outline-primary"
            onClick={handleExportCsv}
          >
            <i className="bi bi-filetype-csv me-1" />
            Export CSV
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

      {/* Report Type Tabs + Filters */}
      <div className="ptut-card p-3 no-print">
        <div className="btn-group mb-3" role="group">
          <button
            type="button"
            className={`btn btn-sm ${
              reportType === 'attendance' ? 'btn-primary fw-semibold' : 'btn-outline-secondary'
            }`}
            onClick={() => setReportType('attendance')}
          >
            <i className="bi bi-clipboard-check me-1" />
            Attendance Report ({attendanceRows.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${
              reportType === 'enrollment' ? 'btn-primary fw-semibold' : 'btn-outline-secondary'
            }`}
            onClick={() => setReportType('enrollment')}
          >
            <i className="bi bi-journal-check me-1" />
            Enrollment Report ({enrollmentRows.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${
              reportType === 'schedule' ? 'btn-primary fw-semibold' : 'btn-outline-secondary'
            }`}
            onClick={() => setReportType('schedule')}
          >
            <i className="bi bi-calendar3 me-1" />
            Schedule Report ({scheduleRows.length})
          </button>
        </div>

        <div className="row g-2">
          <div className="col-md-4">
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Search student, roll no, subject, teacher, room, date..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="col-md-3">
            <select
              className="form-select form-select-sm"
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
            >
              <option value="ALL">All Classes</option>
              {db.classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-3">
            <select
              className="form-select form-select-sm"
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
            >
              <option value="ALL">All Subjects</option>
              {db.subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} — {s.title}
                </option>
              ))}
            </select>
          </div>
          {reportType === 'attendance' ? (
            <div className="col-md-2">
              <select
                className="form-select form-select-sm"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="ALL">All Statuses</option>
                <option value="Present">Present</option>
                <option value="Late">Late</option>
                <option value="Absent">Absent</option>
              </select>
            </div>
          ) : (
            <div className="col-md-2">
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary w-100"
                onClick={() => {
                  setSearch('');
                  setClassFilter('ALL');
                  setSubjectFilter('ALL');
                  setStatusFilter('ALL');
                }}
              >
                Reset
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Report Output */}
      {reportType === 'attendance' && (
        <div className="ptut-card p-4">
          <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
            <h2 className="h6 fw-bold mb-0">Attendance Records Report</h2>
            <span
              className={`badge ${
                filteredAttRate >= LOW_ATTENDANCE_THRESHOLD
                  ? 'bg-success-subtle text-success'
                  : 'bg-danger-subtle text-danger'
              }`}
            >
              Filtered Attendance Rate: {attendanceRows.length > 0 ? `${filteredAttRate}%` : 'N/A'}
            </span>
          </div>
          <div className="table-responsive">
            <table className="table table-sm table-hover ptut-table mb-0">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Roll No</th>
                  <th>Student</th>
                  <th>Class</th>
                  <th>Subject</th>
                  <th>Status</th>
                  <th>Marked By</th>
                </tr>
              </thead>
              <tbody>
                {attendanceRows.map((rec) => {
                  const st = studentMap.get(rec.studentId);
                  const cls = classMap.get(rec.classId);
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
                      <td className="font-monospace small">{st?.rollNo}</td>
                      <td className="fw-semibold">{st?.name}</td>
                      <td>{cls?.name}</td>
                      <td>
                        <span className="badge ptut-badge-teal me-1">{sub?.code}</span>
                        {sub?.title}
                      </td>
                      <td>
                        <span className={`badge ${badgeCls}`}>{rec.status}</span>
                      </td>
                      <td className="small text-muted">{rec.markedBy}</td>
                    </tr>
                  );
                })}
                {attendanceRows.length === 0 && (
                  <tr>
                    <td colSpan={7} className="text-center text-muted py-4">
                      No attendance records match the filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {reportType === 'enrollment' && (
        <div className="ptut-card p-4">
          <h2 className="h6 fw-bold mb-3">Student Enrollment Report</h2>
          <div className="table-responsive">
            <table className="table table-sm table-hover ptut-table mb-0">
              <thead>
                <tr>
                  <th>Roll No</th>
                  <th>Student</th>
                  <th>Class / Section</th>
                  <th>Subject</th>
                  <th className="text-center">Credits</th>
                  <th>Enrolled Date</th>
                </tr>
              </thead>
              <tbody>
                {enrollmentRows.map((enr) => {
                  const st = studentMap.get(enr.studentId);
                  const cls = classMap.get(enr.classId);
                  const sub = subjectMap.get(enr.subjectId);
                  return (
                    <tr key={enr.id}>
                      <td className="font-monospace small">{st?.rollNo}</td>
                      <td className="fw-semibold">{st?.name}</td>
                      <td>{cls?.name}</td>
                      <td>
                        <span className="badge ptut-badge-teal me-1">{sub?.code}</span>
                        {sub?.title}
                      </td>
                      <td className="text-center">{sub?.creditHours}</td>
                      <td className="font-monospace small">{enr.enrolledAt}</td>
                    </tr>
                  );
                })}
                {enrollmentRows.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center text-muted py-4">
                      No enrollment records match the filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {reportType === 'schedule' && (
        <div className="ptut-card p-4">
          <h2 className="h6 fw-bold mb-3">Master Timetable Schedule Report</h2>
          <div className="table-responsive">
            <table className="table table-sm table-hover ptut-table mb-0">
              <thead>
                <tr>
                  <th>Day</th>
                  <th>Time Slot</th>
                  <th>Class / Section</th>
                  <th>Subject</th>
                  <th>Teacher</th>
                  <th>Room / Lab</th>
                </tr>
              </thead>
              <tbody>
                {scheduleRows.map((slot) => {
                  const cls = classMap.get(slot.classId);
                  const sub = subjectMap.get(slot.subjectId);
                  const tch = teacherMap.get(slot.teacherId);
                  return (
                    <tr key={slot.id}>
                      <td className="fw-semibold">{slot.day}</td>
                      <td className="text-nowrap">
                        {formatTime12h(slot.startTime)} – {formatTime12h(slot.endTime)}
                      </td>
                      <td>{cls?.name}</td>
                      <td>
                        <span className="badge ptut-badge-teal me-1">{sub?.code}</span>
                        {sub?.title}
                      </td>
                      <td>{tch?.name}</td>
                      <td>{slot.room}</td>
                    </tr>
                  );
                })}
                {scheduleRows.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center text-muted py-4">
                      No schedule slots match the filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
