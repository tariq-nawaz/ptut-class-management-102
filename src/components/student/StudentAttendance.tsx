'use client';

import React, { useMemo, useState } from 'react';
import { useCms } from '@/context/CmsContext';
import {
  computeAttendancePercentage,
  exportToCsv,
  getStudentSubjectSummaries,
  LOW_ATTENDANCE_THRESHOLD,
} from '@/lib/cmsLogic';
import { Student } from '@/types/cms';

export default function StudentAttendance({ student }: { student: Student }) {
  const { db } = useCms();
  const [subjectFilter, setSubjectFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [dateSearch, setDateSearch] = useState('');

  const subjectSummaries = useMemo(
    () => getStudentSubjectSummaries(student.id, db),
    [db, student.id]
  );

  const subjectMap = useMemo(
    () => new Map(db.subjects.map((s) => [s.id, s])),
    [db.subjects]
  );

  const allRecords = useMemo(
    () =>
      db.attendance
        .filter((a) => a.studentId === student.id)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [db.attendance, student.id]
  );

  const filteredRecords = useMemo(() => {
    return allRecords.filter((rec) => {
      if (subjectFilter !== 'ALL' && rec.subjectId !== subjectFilter) return false;
      if (statusFilter !== 'ALL' && rec.status !== statusFilter) return false;
      if (dateSearch.trim() && !rec.date.includes(dateSearch.trim())) return false;
      return true;
    });
  }, [allRecords, dateSearch, statusFilter, subjectFilter]);

  const overallPct = computeAttendancePercentage(allRecords);

  const handleExportCsv = () => {
    exportToCsv(
      `${student.rollNo}-attendance-records.csv`,
      ['Date', 'Subject Code', 'Subject Title', 'Status', 'Marked By'],
      filteredRecords.map((rec) => {
        const sub = subjectMap.get(rec.subjectId);
        return [rec.date, sub?.code ?? '', sub?.title ?? '', rec.status, rec.markedBy];
      })
    );
  };

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h1 className="h4 fw-bold mb-1">Attendance Records</h1>
          <div className="text-muted small">
            Overall Attendance: <strong>{overallPct}%</strong> · Minimum Requirement:{' '}
            <strong>{LOW_ATTENDANCE_THRESHOLD}%</strong>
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
            Print Attendance
          </button>
        </div>
      </div>

      {/* Subject-wise Summary Cards */}
      <div className="ptut-card p-4">
        <h2 className="h6 fw-bold mb-3">Subject-Wise Attendance Summary</h2>
        <div className="table-responsive">
          <table className="table table-hover ptut-table mb-0">
            <thead>
              <tr>
                <th>Subject</th>
                <th className="text-center">Held</th>
                <th className="text-center">Present</th>
                <th className="text-center">Late</th>
                <th className="text-center">Absent</th>
                <th>Attendance %</th>
                <th>Standing</th>
              </tr>
            </thead>
            <tbody>
              {subjectSummaries.map((item) => (
                <tr key={item.subject.id}>
                  <td>
                    <div className="fw-semibold">
                      {item.subject.code} · {item.subject.title}
                    </div>
                  </td>
                  <td className="text-center">{item.totalClasses}</td>
                  <td className="text-center text-success fw-semibold">{item.present}</td>
                  <td className="text-center text-warning-emphasis fw-semibold">{item.late}</td>
                  <td className="text-center text-danger fw-semibold">{item.absent}</td>
                  <td style={{ minWidth: 160 }}>
                    <div className="d-flex align-items-center gap-2">
                      <div className="progress flex-grow-1" style={{ height: 7 }}>
                        <div
                          className={`progress-bar ${
                            item.isLowAttendance ? 'bg-danger' : 'bg-success'
                          }`}
                          style={{ width: `${Math.min(100, item.percentage)}%` }}
                        />
                      </div>
                      <span className="small fw-bold">{item.percentage}%</span>
                    </div>
                  </td>
                  <td>
                    {item.isLowAttendance ? (
                      <span className="badge bg-danger-subtle text-danger">
                        <i className="bi bi-exclamation-triangle me-1" />
                        Low (&lt;{LOW_ATTENDANCE_THRESHOLD}%)
                      </span>
                    ) : (
                      <span className="badge bg-success-subtle text-success">
                        <i className="bi bi-check-circle me-1" />
                        Eligible
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Date-wise Detailed Log */}
      <div className="ptut-card p-4">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
          <h2 className="h6 fw-bold mb-0">Date-Wise Attendance Log</h2>
          <span className="small text-muted">
            Showing {filteredRecords.length} of {allRecords.length} records
          </span>
        </div>

        <div className="row g-2 mb-3 no-print">
          <div className="col-md-4">
            <select
              className="form-select form-select-sm"
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
            >
              <option value="ALL">All Enrolled Subjects</option>
              {subjectSummaries.map((s) => (
                <option key={s.subject.id} value={s.subject.id}>
                  {s.subject.code} — {s.subject.title}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-3">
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
          <div className="col-md-3">
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Filter by date (YYYY-MM-DD)"
              value={dateSearch}
              onChange={(e) => setDateSearch(e.target.value)}
            />
          </div>
          <div className="col-md-2">
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary w-100"
              onClick={() => {
                setSubjectFilter('ALL');
                setStatusFilter('ALL');
                setDateSearch('');
              }}
            >
              Reset
            </button>
          </div>
        </div>

        <div className="table-responsive">
          <table className="table table-hover ptut-table mb-0">
            <thead>
              <tr>
                <th>Date</th>
                <th>Subject</th>
                <th>Status</th>
                <th>Marked By</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.map((rec) => {
                const sub = subjectMap.get(rec.subjectId);
                const badgeCls =
                  rec.status === 'Present'
                    ? 'bg-success-subtle text-success'
                    : rec.status === 'Late'
                      ? 'bg-warning-subtle text-warning-emphasis'
                      : 'bg-danger-subtle text-danger';
                return (
                  <tr key={rec.id}>
                    <td className="font-monospace">{rec.date}</td>
                    <td>
                      <span className="badge ptut-badge-teal me-2">{sub?.code}</span>
                      {sub?.title}
                    </td>
                    <td>
                      <span className={`badge ${badgeCls}`}>{rec.status}</span>
                    </td>
                    <td className="text-muted small">{rec.markedBy}</td>
                  </tr>
                );
              })}
              {filteredRecords.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-center text-muted py-4">
                    No attendance records match the current filters.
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
