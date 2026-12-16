'use client';

import React, { useMemo, useState } from 'react';
import { useCms } from '@/context/CmsContext';
import {
  detectScheduleConflicts,
  formatTime12h,
  WEEK_DAYS,
} from '@/lib/cmsLogic';
import { ScheduleSlot, WeekDay } from '@/types/cms';

const SUGGESTED_ROOMS = [
  'Lecture Hall 102',
  'SE-Lab 1',
  'SE-Lab 2',
  'Smart Classroom 204',
  'Tianjin Innovation Lab',
];

export default function ScheduleManager() {
  const { db, addSchedule, updateSchedule, deleteSchedule } = useCms();

  const [dayFilter, setDayFilter] = useState<string>('ALL');
  const [classFilter, setClassFilter] = useState<string>('ALL');
  const [teacherFilter, setTeacherFilter] = useState<string>('ALL');

  const [editingSlot, setEditingSlot] = useState<ScheduleSlot | null>(null);
  const [classId, setClassId] = useState(db.classes[0]?.id ?? '');
  const [subjectId, setSubjectId] = useState(db.subjects[0]?.id ?? '');
  const [teacherId, setTeacherId] = useState(db.teachers[0]?.id ?? '');
  const [day, setDay] = useState<WeekDay>('Monday');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:30');
  const [room, setRoom] = useState('SE-Lab 1');
  const [submitError, setSubmitError] = useState<string | null>(null);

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

  // Live conflict check as user edits form fields
  const liveConflicts = useMemo(() => {
    if (!classId || !subjectId || !teacherId) return [];
    return detectScheduleConflicts(
      {
        id: editingSlot?.id,
        classId,
        subjectId,
        teacherId,
        day,
        startTime,
        endTime,
        room,
      },
      db.schedules,
      db.teachers,
      db.classes,
      db.subjects
    );
  }, [
    classId,
    day,
    db.classes,
    db.schedules,
    db.subjects,
    db.teachers,
    editingSlot?.id,
    endTime,
    room,
    startTime,
    subjectId,
    teacherId,
  ]);

  const filteredSchedules = useMemo(() => {
    return db.schedules
      .filter((s) => (dayFilter === 'ALL' ? true : s.day === dayFilter))
      .filter((s) => (classFilter === 'ALL' ? true : s.classId === classFilter))
      .filter((s) => (teacherFilter === 'ALL' ? true : s.teacherId === teacherFilter))
      .sort((a, b) => {
        const d = WEEK_DAYS.indexOf(a.day) - WEEK_DAYS.indexOf(b.day);
        if (d !== 0) return d;
        return a.startTime.localeCompare(b.startTime);
      });
  }, [classFilter, dayFilter, db.schedules, teacherFilter]);

  const resetForm = () => {
    setEditingSlot(null);
    setSubmitError(null);
  };

  const handleEditClick = (slot: ScheduleSlot) => {
    setEditingSlot(slot);
    setClassId(slot.classId);
    setSubjectId(slot.subjectId);
    setTeacherId(slot.teacherId);
    setDay(slot.day);
    setStartTime(slot.startTime);
    setEndTime(slot.endTime);
    setRoom(slot.room);
    setSubmitError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const payload = {
      classId,
      subjectId,
      teacherId,
      day,
      startTime,
      endTime,
      room: room.trim(),
    };
    const res = editingSlot
      ? updateSchedule({ ...payload, id: editingSlot.id })
      : addSchedule(payload);

    if (!res.ok) {
      setSubmitError(res.message);
      return;
    }
    resetForm();
  };

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <h1 className="h4 fw-bold mb-1">Class Scheduling &amp; Conflict Prevention</h1>
        <div className="text-muted small">
          Create and update timetable slots with automatic overlap detection for teachers, rooms/labs, and sections
        </div>
      </div>

      {/* Create / Edit Schedule Form */}
      <div className="ptut-card p-4 no-print">
        <div className="d-flex align-items-center justify-content-between mb-3">
          <h2 className="h6 fw-bold mb-0">
            <i className="bi bi-calendar-plus text-primary me-2" />
            {editingSlot ? 'Edit Class Schedule Slot' : 'Create New Schedule Slot'}
          </h2>
          {liveConflicts.length === 0 ? (
            <span className="badge bg-success-subtle text-success">
              <i className="bi bi-check-circle me-1" />
              No Timing Conflicts
            </span>
          ) : (
            <span className="badge bg-danger-subtle text-danger">
              <i className="bi bi-exclamation-octagon me-1" />
              {liveConflicts.length} Conflict(s) Detected
            </span>
          )}
        </div>

        {(liveConflicts.length > 0 || submitError) && (
          <div className="alert alert-danger py-2 small mb-3" role="alert">
            <div className="fw-bold mb-1">
              <i className="bi bi-shield-x me-1" />
              Schedule Conflict Warning
            </div>
            {liveConflicts.length > 0 ? (
              <ul className="mb-0 ps-3">
                {liveConflicts.map((c, idx) => (
                  <li key={`${c.conflictingSlotId}-${idx}`}>{c.message}</li>
                ))}
              </ul>
            ) : (
              <div>{submitError}</div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-md-4 col-lg-3">
              <label className="form-label small fw-semibold mb-1">Class / Section</label>
              <select
                className="form-select form-select-sm"
                value={classId}
                onChange={(e) => setClassId(e.target.value)}
                required
              >
                {db.classes.map((cls) => (
                  <option key={cls.id} value={cls.id}>
                    {cls.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-4 col-lg-3">
              <label className="form-label small fw-semibold mb-1">Subject</label>
              <select
                className="form-select form-select-sm"
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                required
              >
                {db.subjects.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.code} — {sub.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-4 col-lg-3">
              <label className="form-label small fw-semibold mb-1">Teacher</label>
              <select
                className="form-select form-select-sm"
                value={teacherId}
                onChange={(e) => setTeacherId(e.target.value)}
                required
              >
                {db.teachers.map((tch) => (
                  <option key={tch.id} value={tch.id}>
                    {tch.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-4 col-lg-3">
              <label className="form-label small fw-semibold mb-1">Day</label>
              <select
                className="form-select form-select-sm"
                value={day}
                onChange={(e) => setDay(e.target.value as WeekDay)}
                required
              >
                {WEEK_DAYS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-6 col-md-3 col-lg-2">
              <label className="form-label small fw-semibold mb-1">Start Time</label>
              <input
                type="time"
                className="form-control form-control-sm"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
              />
            </div>

            <div className="col-6 col-md-3 col-lg-2">
              <label className="form-label small fw-semibold mb-1">End Time</label>
              <input
                type="time"
                className="form-control form-control-sm"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
              />
            </div>

            <div className="col-md-6 col-lg-4">
              <label className="form-label small fw-semibold mb-1">Room / Lab</label>
              <input
                type="text"
                list="ptut-room-suggestions"
                className="form-control form-control-sm"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                placeholder="e.g. SE-Lab 1"
                required
              />
              <datalist id="ptut-room-suggestions">
                {SUGGESTED_ROOMS.map((r) => (
                  <option key={r} value={r} />
                ))}
              </datalist>
            </div>

            <div className="col-lg-4 d-flex align-items-end gap-2">
              <button
                type="submit"
                className="btn btn-sm btn-primary fw-semibold flex-grow-1"
                disabled={liveConflicts.length > 0}
              >
                <i className="bi bi-check2-circle me-1" />
                {editingSlot ? 'Update Schedule' : 'Add Schedule Slot'}
              </button>
              {editingSlot && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </div>
        </form>
      </div>

      {/* Filters & Timetable */}
      <div className="ptut-card p-4">
        <div className="row g-2 mb-3 no-print">
          <div className="col-md-3">
            <select
              className="form-select form-select-sm"
              value={dayFilter}
              onChange={(e) => setDayFilter(e.target.value)}
            >
              <option value="ALL">All Days</option>
              {WEEK_DAYS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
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
          <div className="col-md-4">
            <select
              className="form-select form-select-sm"
              value={teacherFilter}
              onChange={(e) => setTeacherFilter(e.target.value)}
            >
              <option value="ALL">All Teachers</option>
              {db.teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-2">
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary w-100"
              onClick={() => {
                setDayFilter('ALL');
                setClassFilter('ALL');
                setTeacherFilter('ALL');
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
                <th>Day</th>
                <th>Time Slot</th>
                <th>Class</th>
                <th>Subject</th>
                <th>Teacher</th>
                <th>Room / Lab</th>
                <th className="text-end no-print">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSchedules.map((slot) => {
                const cls = classMap.get(slot.classId);
                const sub = subjectMap.get(slot.subjectId);
                const tch = teacherMap.get(slot.teacherId);
                return (
                  <tr key={slot.id}>
                    <td>
                      <span className="badge bg-primary-subtle text-primary">
                        {slot.day}
                      </span>
                    </td>
                    <td className="text-nowrap fw-semibold">
                      {formatTime12h(slot.startTime)} – {formatTime12h(slot.endTime)}
                    </td>
                    <td className="fw-semibold">{cls?.name}</td>
                    <td>
                      <span className="badge ptut-badge-teal me-1">{sub?.code}</span>
                      {sub?.title}
                    </td>
                    <td>{tch?.name}</td>
                    <td>
                      <span className="badge bg-light text-dark border">{slot.room}</span>
                    </td>
                    <td className="text-end text-nowrap no-print">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary me-1"
                        onClick={() => handleEditClick(slot)}
                        title="Edit Slot"
                      >
                        <i className="bi bi-pencil-square" />
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => {
                          if (window.confirm('Delete this class schedule slot?')) {
                            deleteSchedule(slot.id);
                          }
                        }}
                        title="Delete Slot"
                      >
                        <i className="bi bi-trash" />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filteredSchedules.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center text-muted py-4">
                    No schedules match the selected filters.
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
