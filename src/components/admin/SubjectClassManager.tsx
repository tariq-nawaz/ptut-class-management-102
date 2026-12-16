'use client';

import React, { useMemo, useState } from 'react';
import { useCms } from '@/context/CmsContext';
import { hasDuplicateEnrollment } from '@/lib/cmsLogic';
import { ClassSection, Subject } from '@/types/cms';

export default function SubjectClassManager() {
  const {
    db,
    addSubject,
    updateSubject,
    deleteSubject,
    addClassSection,
    updateClassSection,
    deleteClassSection,
    enrollStudent,
    bulkEnrollClassStudents,
    unenrollStudent,
    notify,
  } = useCms();

  // Subject form state
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [subCode, setSubCode] = useState('');
  const [subTitle, setSubTitle] = useState('');
  const [subCredits, setSubCredits] = useState(3);
  const [subDesc, setSubDesc] = useState('');
  const [subError, setSubError] = useState<string | null>(null);

  // Class form state
  const [editingClass, setEditingClass] = useState<ClassSection | null>(null);
  const [clsName, setClsName] = useState('');
  const [clsProgram, setClsProgram] = useState('B.Sc. Software Engineering Technology');
  const [clsSemester, setClsSemester] = useState('5th Semester');
  const [clsShift, setClsShift] = useState<'Morning' | 'Evening'>('Morning');
  const [clsYear, setClsYear] = useState('2024–2028');
  const [clsError, setClsError] = useState<string | null>(null);

  // Enrollment state
  const [enrStudentId, setEnrStudentId] = useState(db.students[0]?.id ?? '');
  const [enrClassId, setEnrClassId] = useState(db.classes[0]?.id ?? '');
  const [enrSubjectId, setEnrSubjectId] = useState(db.subjects[0]?.id ?? '');
  const [enrError, setEnrError] = useState<string | null>(null);
  const [enrSearch, setEnrSearch] = useState('');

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

  const isDuplicatePreview = useMemo(() => {
    if (!enrStudentId || !enrClassId || !enrSubjectId) return false;
    return hasDuplicateEnrollment(db.enrollments, enrStudentId, enrClassId, enrSubjectId);
  }, [db.enrollments, enrClassId, enrStudentId, enrSubjectId]);

  const filteredEnrollments = useMemo(() => {
    const q = enrSearch.trim().toLowerCase();
    return db.enrollments.filter((e) => {
      if (!q) return true;
      const st = studentMap.get(e.studentId);
      const cls = classMap.get(e.classId);
      const sub = subjectMap.get(e.subjectId);
      return (
        st?.name.toLowerCase().includes(q) ||
        st?.rollNo.toLowerCase().includes(q) ||
        cls?.name.toLowerCase().includes(q) ||
        sub?.code.toLowerCase().includes(q) ||
        sub?.title.toLowerCase().includes(q)
      );
    });
  }, [classMap, db.enrollments, enrSearch, studentMap, subjectMap]);

  const handleSaveSubject = (e: React.FormEvent) => {
    e.preventDefault();
    setSubError(null);
    if (!subCode.trim() || !subTitle.trim()) {
      setSubError('Subject code and title are required.');
      return;
    }
    const res = editingSubject
      ? updateSubject({
          ...editingSubject,
          code: subCode.trim(),
          title: subTitle.trim(),
          creditHours: subCredits,
          description: subDesc.trim(),
        })
      : addSubject({
          code: subCode.trim(),
          title: subTitle.trim(),
          creditHours: subCredits,
          description: subDesc.trim(),
        });

    if (!res.ok) {
      setSubError(res.message);
      return;
    }
    setEditingSubject(null);
    setSubCode('');
    setSubTitle('');
    setSubCredits(3);
    setSubDesc('');
  };

  const handleSaveClass = (e: React.FormEvent) => {
    e.preventDefault();
    setClsError(null);
    if (!clsName.trim()) {
      setClsError('Class/Section name is required.');
      return;
    }
    const res = editingClass
      ? updateClassSection({
          ...editingClass,
          name: clsName.trim(),
          program: clsProgram.trim(),
          semester: clsSemester.trim(),
          shift: clsShift,
          academicYear: clsYear.trim(),
        })
      : addClassSection({
          name: clsName.trim(),
          program: clsProgram.trim(),
          semester: clsSemester.trim(),
          shift: clsShift,
          academicYear: clsYear.trim(),
        });

    if (!res.ok) {
      setClsError(res.message);
      return;
    }
    setEditingClass(null);
    setClsName('');
  };

  const handleEnroll = (e: React.FormEvent) => {
    e.preventDefault();
    setEnrError(null);
    const res = enrollStudent(enrStudentId, enrClassId, enrSubjectId);
    if (!res.ok) {
      setEnrError(res.message);
    }
  };

  const handleBulkEnroll = () => {
    setEnrError(null);
    const res = bulkEnrollClassStudents(enrClassId, enrSubjectId);
    if (!res.ok) {
      setEnrError(res.message);
    }
  };

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <h1 className="h4 fw-bold mb-1">Subjects, Classes &amp; Student Enrollment</h1>
        <div className="text-muted small">
          Manage PTUT BSET curriculum subjects, class sections, and course enrollments with duplicate prevention
        </div>
      </div>

      {/* Subjects & Classes Management */}
      <div className="row g-4">
        {/* Subjects */}
        <div className="col-lg-6">
          <div className="ptut-card p-4 h-100 d-flex flex-column gap-3">
            <h2 className="h6 fw-bold mb-0">
              <i className="bi bi-journal-bookmark-fill text-primary me-2" />
              Subjects ({db.subjects.length})
            </h2>

            <form onSubmit={handleSaveSubject} className="border rounded-3 p-3 bg-light bg-opacity-50 no-print">
              {subError && <div className="alert alert-danger py-2 small">{subError}</div>}
              <div className="row g-2">
                <div className="col-sm-4">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Code (e.g. SET-410)"
                    value={subCode}
                    onChange={(e) => setSubCode(e.target.value)}
                    required
                  />
                </div>
                <div className="col-sm-5">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Subject Title"
                    value={subTitle}
                    onChange={(e) => setSubTitle(e.target.value)}
                    required
                  />
                </div>
                <div className="col-sm-3">
                  <input
                    type="number"
                    min={1}
                    max={6}
                    className="form-control form-control-sm"
                    value={subCredits}
                    onChange={(e) => setSubCredits(Number(e.target.value))}
                    title="Credit Hours"
                    required
                  />
                </div>
                <div className="col-12">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Short description (optional)"
                    value={subDesc}
                    onChange={(e) => setSubDesc(e.target.value)}
                  />
                </div>
                <div className="col-12 d-flex gap-2 justify-content-end">
                  {editingSubject && (
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary"
                      onClick={() => {
                        setEditingSubject(null);
                        setSubCode('');
                        setSubTitle('');
                        setSubCredits(3);
                        setSubDesc('');
                      }}
                    >
                      Cancel Edit
                    </button>
                  )}
                  <button type="submit" className="btn btn-sm btn-primary fw-semibold">
                    {editingSubject ? 'Update Subject' : 'Add Subject'}
                  </button>
                </div>
              </div>
            </form>

            <div className="table-responsive">
              <table className="table table-sm table-hover ptut-table mb-0">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Title</th>
                    <th className="text-center">Cr</th>
                    <th className="text-end no-print">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {db.subjects.map((sub) => (
                    <tr key={sub.id}>
                      <td className="fw-bold text-primary">{sub.code}</td>
                      <td>{sub.title}</td>
                      <td className="text-center">{sub.creditHours}</td>
                      <td className="text-end text-nowrap no-print">
                        <button
                          type="button"
                          className="btn btn-sm btn-link p-0 me-2"
                          onClick={() => {
                            setEditingSubject(sub);
                            setSubCode(sub.code);
                            setSubTitle(sub.title);
                            setSubCredits(sub.creditHours);
                            setSubDesc(sub.description ?? '');
                          }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-link text-danger p-0"
                          onClick={() => {
                            if (window.confirm(`Delete ${sub.code}?`)) {
                              deleteSubject(sub.id);
                            }
                          }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Classes / Sections */}
        <div className="col-lg-6">
          <div className="ptut-card p-4 h-100 d-flex flex-column gap-3">
            <h2 className="h6 fw-bold mb-0">
              <i className="bi bi-building text-success me-2" />
              Classes &amp; Sections ({db.classes.length})
            </h2>

            <form onSubmit={handleSaveClass} className="border rounded-3 p-3 bg-light bg-opacity-50 no-print">
              {clsError && <div className="alert alert-danger py-2 small">{clsError}</div>}
              <div className="row g-2">
                <div className="col-sm-4">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Section (BSET-F25-A)"
                    value={clsName}
                    onChange={(e) => setClsName(e.target.value)}
                    required
                  />
                </div>
                <div className="col-sm-4">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Semester"
                    value={clsSemester}
                    onChange={(e) => setClsSemester(e.target.value)}
                    required
                  />
                </div>
                <div className="col-sm-4">
                  <select
                    className="form-select form-select-sm"
                    value={clsShift}
                    onChange={(e) => setClsShift(e.target.value as 'Morning' | 'Evening')}
                  >
                    <option value="Morning">Morning</option>
                    <option value="Evening">Evening</option>
                  </select>
                </div>
                <div className="col-sm-8">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Program"
                    value={clsProgram}
                    onChange={(e) => setClsProgram(e.target.value)}
                  />
                </div>
                <div className="col-sm-4">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Session"
                    value={clsYear}
                    onChange={(e) => setClsYear(e.target.value)}
                  />
                </div>
                <div className="col-12 d-flex gap-2 justify-content-end">
                  {editingClass && (
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary"
                      onClick={() => {
                        setEditingClass(null);
                        setClsName('');
                      }}
                    >
                      Cancel Edit
                    </button>
                  )}
                  <button type="submit" className="btn btn-sm btn-success fw-semibold">
                    {editingClass ? 'Update Section' : 'Add Class Section'}
                  </button>
                </div>
              </div>
            </form>

            <div className="table-responsive">
              <table className="table table-sm table-hover ptut-table mb-0">
                <thead>
                  <tr>
                    <th>Section</th>
                    <th>Semester</th>
                    <th>Shift</th>
                    <th className="text-end no-print">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {db.classes.map((cls) => (
                    <tr key={cls.id}>
                      <td className="fw-bold">{cls.name}</td>
                      <td>{cls.semester}</td>
                      <td>
                        <span className="badge bg-light text-dark border">{cls.shift}</span>
                      </td>
                      <td className="text-end text-nowrap no-print">
                        <button
                          type="button"
                          className="btn btn-sm btn-link p-0 me-2"
                          onClick={() => {
                            setEditingClass(cls);
                            setClsName(cls.name);
                            setClsProgram(cls.program);
                            setClsSemester(cls.semester);
                            setClsShift(cls.shift);
                            setClsYear(cls.academicYear);
                          }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-link text-danger p-0"
                          onClick={() => {
                            const res = deleteClassSection(cls.id);
                            if (!res.ok) notify('danger', res.message);
                          }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Student Subject Enrollment Panel */}
      <div className="ptut-card p-4">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
          <div>
            <h2 className="h6 fw-bold mb-0">
              Student Course Enrollments ({db.enrollments.length})
            </h2>
            <div className="small text-muted">
              Duplicate-enrollment protection automatically blocks assigning the same student twice to a class subject.
            </div>
          </div>
        </div>

        <form onSubmit={handleEnroll} className="border rounded-3 p-3 bg-light bg-opacity-50 mb-3 no-print">
          {(enrError || isDuplicatePreview) && (
            <div className="alert alert-warning py-2 small mb-2 d-flex align-items-center gap-2">
              <i className="bi bi-shield-exclamation" />
              <span>
                {enrError ??
                  'Duplicate notice: This student is already enrolled in the selected class & subject.'}
              </span>
            </div>
          )}

          <div className="row g-2 align-items-end">
            <div className="col-md-4">
              <label className="form-label small fw-semibold mb-1">Student</label>
              <select
                className="form-select form-select-sm"
                value={enrStudentId}
                onChange={(e) => {
                  const st = studentMap.get(e.target.value);
                  setEnrStudentId(e.target.value);
                  if (st) setEnrClassId(st.classId);
                  setEnrError(null);
                }}
              >
                {db.students.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.rollNo} — {st.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold mb-1">Class / Section</label>
              <select
                className="form-select form-select-sm"
                value={enrClassId}
                onChange={(e) => {
                  setEnrClassId(e.target.value);
                  setEnrError(null);
                }}
              >
                {db.classes.map((cls) => (
                  <option key={cls.id} value={cls.id}>
                    {cls.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold mb-1">Subject</label>
              <select
                className="form-select form-select-sm"
                value={enrSubjectId}
                onChange={(e) => {
                  setEnrSubjectId(e.target.value);
                  setEnrError(null);
                }}
              >
                {db.subjects.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.code} — {sub.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-2 d-flex gap-1">
              <button
                type="submit"
                className="btn btn-sm btn-primary fw-semibold flex-grow-1"
                disabled={isDuplicatePreview}
              >
                Enroll
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline-primary"
                onClick={handleBulkEnroll}
                title="Enroll all students of selected class into selected subject"
              >
                All
              </button>
            </div>
          </div>
        </form>

        <div className="mb-2 no-print" style={{ maxWidth: 340 }}>
          <input
            type="text"
            className="form-control form-control-sm"
            placeholder="Search enrollments by student, section, or subject..."
            value={enrSearch}
            onChange={(e) => setEnrSearch(e.target.value)}
          />
        </div>

        <div className="table-responsive" style={{ maxHeight: 340 }}>
          <table className="table table-sm table-hover ptut-table mb-0">
            <thead>
              <tr>
                <th>Roll No</th>
                <th>Student</th>
                <th>Class</th>
                <th>Subject</th>
                <th>Enrolled On</th>
                <th className="text-end no-print">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredEnrollments.map((enr) => {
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
                    <td className="small text-muted">{enr.enrolledAt}</td>
                    <td className="text-end no-print">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger py-0 px-2"
                        onClick={() => unenrollStudent(enr.id)}
                      >
                        Unenroll
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filteredEnrollments.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center text-muted py-3">
                    No enrollments match your filter.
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
