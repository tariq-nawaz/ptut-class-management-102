'use client';

import React, { useMemo, useState } from 'react';
import { useCms } from '@/context/CmsContext';
import { exportToCsv, formatTime12h, WEEK_DAYS } from '@/lib/cmsLogic';
import { Student } from '@/types/cms';

export default function StudentTimetable({ student }: { student: Student }) {
  const { db } = useCms();
  const [dayFilter, setDayFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const studentClass = db.classes.find((c) => c.id === student.classId);
  const enrolledSubjectIds = useMemo(
    () =>
      new Set(
        db.enrollments
          .filter((e) => e.studentId === student.id)
          .map((e) => e.subjectId)
      ),
    [db.enrollments, student.id]
  );

  const subjectMap = useMemo(
    () => new Map(db.subjects.map((s) => [s.id, s])),
    [db.subjects]
  );
  const teacherMap = useMemo(
    () => new Map(db.teachers.map((t) => [t.id, t])),
    [db.teachers]
  );

  const filteredSlots = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return db.schedules
      .filter(
        (s) => s.classId === student.classId && enrolledSubjectIds.has(s.subjectId)
      )
      .filter((s) => (dayFilter === 'ALL' ? true : s.day === dayFilter))
      .filter((s) => {
        if (!q) return true;
        const sub = subjectMap.get(s.subjectId);
        const tch = teacherMap.get(s.teacherId);
        return (
          sub?.code.toLowerCase().includes(q) ||
          sub?.title.toLowerCase().includes(q) ||
          tch?.name.toLowerCase().includes(q) ||
          s.room.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const dayDiff = WEEK_DAYS.indexOf(a.day) - WEEK_DAYS.indexOf(b.day);
        if (dayDiff !== 0) return dayDiff;
        return a.startTime.localeCompare(b.startTime);
      });
  }, [
    db.schedules,
    dayFilter,
    enrolledSubjectIds,
    searchQuery,
    student.classId,
    subjectMap,
    teacherMap,
  ]);

  const handleExportCsv = () => {
    exportToCsv(
      `${student.rollNo}-timetable.csv`,
      ['Class/Section', 'Day', 'Start Time', 'End Time', 'Subject Code', 'Subject Title', 'Teacher', 'Room/Lab'],
      filteredSlots.map((slot) => {
        const sub = subjectMap.get(slot.subjectId);
        const tch = teacherMap.get(slot.teacherId);
        return [
          studentClass?.name ?? '',
          slot.day,
          formatTime12h(slot.startTime),
          formatTime12h(slot.endTime),
          sub?.code ?? '',
          sub?.title ?? '',
          tch?.name ?? '',
          slot.room,
        ];
      })
    );
  };

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h1 className="h4 fw-bold mb-1">Personal Class Schedule / Timetable</h1>
          <div className="text-muted small">
            Section: <strong>{studentClass?.name}</strong> · Showing enrolled courses for {student.name}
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
            Print Timetable
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="ptut-card p-3 no-print">
        <div className="row g-3">
          <div className="col-md-5">
            <label className="form-label small fw-semibold mb-1">
              Search Subject, Teacher, or Room
            </label>
            <div className="input-group input-group-sm">
              <span className="input-group-text bg-light">
                <i className="bi bi-search" />
              </span>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. SET-301, Zaigham, SE-Lab..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold mb-1">Filter by Day</label>
            <select
              className="form-select form-select-sm"
              value={dayFilter}
              onChange={(e) => setDayFilter(e.target.value)}
            >
              <option value="ALL">All Weekdays</option>
              {WEEK_DAYS.map((day) => (
                <option key={day} value={day}>
                  {day}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-3 d-flex align-items-end">
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary w-100"
              onClick={() => {
                setDayFilter('ALL');
                setSearchQuery('');
              }}
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Timetable Table */}
      <div className="ptut-card overflow-hidden">
        <div className="table-responsive">
          <table className="table table-hover ptut-table mb-0">
            <thead>
              <tr>
                <th>Class / Section</th>
                <th>Day</th>
                <th>Time Slot</th>
                <th>Subject</th>
                <th>Teacher</th>
                <th>Room / Lab</th>
              </tr>
            </thead>
            <tbody>
              {filteredSlots.map((slot) => {
                const sub = subjectMap.get(slot.subjectId);
                const tch = teacherMap.get(slot.teacherId);
                return (
                  <tr key={slot.id}>
                    <td className="fw-semibold">{studentClass?.name}</td>
                    <td>
                      <span className="badge bg-primary-subtle text-primary">
                        {slot.day}
                      </span>
                    </td>
                    <td className="text-nowrap fw-medium">
                      {formatTime12h(slot.startTime)} – {formatTime12h(slot.endTime)}
                    </td>
                    <td>
                      <div className="fw-semibold">
                        {sub?.code} · {sub?.title}
                      </div>
                      <div className="small text-muted">{sub?.creditHours} Credit Hours</div>
                    </td>
                    <td>{tch?.name ?? 'TBA'}</td>
                    <td>
                      <span className="badge bg-light text-dark border">
                        <i className="bi bi-door-open me-1" />
                        {slot.room}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {filteredSlots.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center text-muted py-4">
                    No matching class schedule slots found.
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
