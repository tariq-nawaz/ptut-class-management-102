'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useCms } from '@/context/CmsContext';
import { getTodayIsoDate } from '@/lib/cmsLogic';
import { AttendanceStatus } from '@/types/cms';

export default function AttendanceManager() {
  const { db, saveAttendanceBatch, notify } = useCms();

  const [classId, setClassId] = useState(db.classes[0]?.id ?? '');
  const [subjectId, setSubjectId] = useState('sub-3');
  const [date, setDate] = useState(getTodayIsoDate());
  const [draftStatuses, setDraftStatuses] = useState<Record<string, AttendanceStatus>>({});

  // Students enrolled in the selected class + subject
  const enrolledStudents = useMemo(() => {
    const enrolledIds = new Set(
      db.enrollments
        .filter((e) => e.classId === classId && e.subjectId === subjectId)
        .map((e) => e.studentId)
    );
    return db.students
      .filter((s) => enrolledIds.has(s.id))
      .sort((a, b) => a.rollNo.localeCompare(b.rollNo));
  }, [classId, db.enrollments, db.students, subjectId]);

  const existingRecordsForSession = useMemo(() => {
    const map = new Map<string, AttendanceStatus>();
    for (const rec of db.attendance) {
      if (rec.classId === classId && rec.subjectId === subjectId && rec.date === date) {
        map.set(rec.studentId, rec.status);
      }
    }
    return map;
  }, [classId, date, db.attendance, subjectId]);

  // Synchronize draft statuses when class/subject/date/enrolled students change
  useEffect(() => {
    const next: Record<string, AttendanceStatus> = {};
    for (const st of enrolledStudents) {
      next[st.id] = existingRecordsForSession.get(st.id) ?? 'Present';
    }
    setDraftStatuses(next);
  }, [enrolledStudents, existingRecordsForSession]);

  const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
    setDraftStatuses((prev) => ({ ...prev, [studentId]: status }));
  };

  const handleMarkAllPresent = () => {
    const next: Record<string, AttendanceStatus> = {};
    for (const st of enrolledStudents) {
      next[st.id] = 'Present';
    }
    setDraftStatuses(next);
    notify('info', 'All enrolled students marked Present (click Save Attendance to commit).');
  };

  const handleSaveAttendance = () => {
    const entries = enrolledStudents.map((st) => ({
      studentId: st.id,
      status: draftStatuses[st.id] ?? 'Present',
    }));
    saveAttendanceBatch(classId, subjectId, date, entries);
  };

  const counts = useMemo(() => {
    let present = 0;
    let late = 0;
    let absent = 0;
    for (const st of enrolledStudents) {
      const status = draftStatuses[st.id] ?? 'Present';
      if (status === 'Present') present += 1;
      else if (status === 'Late') late += 1;
      else absent += 1;
    }
    return { present, late, absent };
  }, [draftStatuses, enrolledStudents]);

  const selectedClass = db.classes.find((c) => c.id === classId);
  const selectedSubject = db.subjects.find((s) => s.id === subjectId);

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h1 className="h4 fw-bold mb-1">Attendance Management</h1>
          <div className="text-muted small">
            Load enrolled students by class, subject, and date to mark or update attendance
          </div>
        </div>
        {existingRecordsForSession.size > 0 && (
          <span className="badge bg-info-subtle text-info-emphasis px-3 py-2">
            <i className="bi bi-pencil-fill me-1" />
            Editing Saved Attendance for {date}
          </span>
        )}
      </div>

      {/* Session Selector */}
      <div className="ptut-card p-4">
        <div className="row g-3 align-items-end">
          <div className="col-md-4">
            <label className="form-label small fw-semibold mb-1">Class / Section</label>
            <select
              className="form-select form-select-sm"
              value={classId}
              onChange={(e) => setClassId(e.target.value)}
            >
              {db.classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.name} — {cls.semester}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold mb-1">Subject</label>
            <select
              className="form-select form-select-sm"
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
            >
              {db.subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.code} — {sub.title}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold mb-1">Session Date</label>
            <input
              type="date"
              className="form-control form-control-sm"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Attendance Marking Table */}
      <div className="ptut-card p-4">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
          <div>
            <h2 className="h6 fw-bold mb-1">
              {selectedClass?.name} · {selectedSubject?.code} ({selectedSubject?.title})
            </h2>
            <div className="small text-muted">
              Enrolled Students: <strong>{enrolledStudents.length}</strong> · Present:{' '}
              <strong className="text-success">{counts.present}</strong> · Late:{' '}
              <strong className="text-warning-emphasis">{counts.late}</strong> · Absent:{' '}
              <strong className="text-danger">{counts.absent}</strong>
            </div>
          </div>

          <div className="d-flex flex-wrap gap-2 no-print">
            <button
              type="button"
              className="btn btn-sm btn-outline-success fw-semibold"
              onClick={handleMarkAllPresent}
              disabled={enrolledStudents.length === 0}
            >
              <i className="bi bi-check-all me-1" />
              Mark All Present
            </button>
            <button
              type="button"
              className="btn btn-sm btn-primary fw-semibold"
              onClick={handleSaveAttendance}
              disabled={enrolledStudents.length === 0}
            >
              <i className="bi bi-save me-1" />
              {existingRecordsForSession.size > 0
                ? 'Update Attendance'
                : 'Save Attendance'}
            </button>
          </div>
        </div>

        {enrolledStudents.length === 0 ? (
          <div className="alert alert-info small mb-0">
            No students are currently enrolled in <strong>{selectedSubject?.code}</strong> for{' '}
            <strong>{selectedClass?.name}</strong>. Enroll students under{' '}
            <em>Subjects &amp; Classes</em> first.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover ptut-table mb-0">
              <thead>
                <tr>
                  <th>Roll No</th>
                  <th>Student Name</th>
                  <th>Status</th>
                  <th className="text-end no-print">Mark Attendance</th>
                </tr>
              </thead>
              <tbody>
                {enrolledStudents.map((st) => {
                  const current = draftStatuses[st.id] ?? 'Present';
                  return (
                    <tr key={st.id}>
                      <td className="font-monospace fw-semibold text-primary">
                        {st.rollNo}
                      </td>
                      <td>
                        <div className="fw-semibold">{st.name}</div>
                        <div className="small text-muted">{st.email}</div>
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            current === 'Present'
                              ? 'bg-success-subtle text-success'
                              : current === 'Late'
                                ? 'bg-warning-subtle text-warning-emphasis'
                                : 'bg-danger-subtle text-danger'
                          }`}
                        >
                          {current}
                        </span>
                      </td>
                      <td className="text-end no-print">
                        <div className="btn-group btn-group-sm" role="group">
                          <button
                            type="button"
                            className={`btn ${
                              current === 'Present'
                                ? 'btn-success'
                                : 'btn-outline-success'
                            }`}
                            onClick={() => handleStatusChange(st.id, 'Present')}
                          >
                            Present
                          </button>
                          <button
                            type="button"
                            className={`btn ${
                              current === 'Late'
                                ? 'btn-warning text-dark'
                                : 'btn-outline-warning text-dark'
                            }`}
                            onClick={() => handleStatusChange(st.id, 'Late')}
                          >
                            Late
                          </button>
                          <button
                            type="button"
                            className={`btn ${
                              current === 'Absent'
                                ? 'btn-danger'
                                : 'btn-outline-danger'
                            }`}
                            onClick={() => handleStatusChange(st.id, 'Absent')}
                          >
                            Absent
                          </button>
                        </div>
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
  );
}
