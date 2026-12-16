'use client';

import React, { useMemo, useState } from 'react';
import { useCms } from '@/context/CmsContext';
import { Teacher } from '@/types/cms';

interface TeacherFormState {
  teacherId: string;
  name: string;
  email: string;
  department: string;
  specialization: string;
  assignedSubjectIds: string[];
}

export default function TeacherManager() {
  const { db, addTeacher, updateTeacher, deleteTeacher, notify } = useCms();

  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [form, setForm] = useState<TeacherFormState>({
    teacherId: '',
    name: '',
    email: '',
    department: 'Software Engineering Technology',
    specialization: '',
    assignedSubjectIds: [],
  });

  const subjectMap = useMemo(
    () => new Map(db.subjects.map((s) => [s.id, s])),
    [db.subjects]
  );

  const filteredTeachers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return db.teachers.filter((t) => {
      if (subjectFilter !== 'ALL' && !t.assignedSubjectIds.includes(subjectFilter)) {
        return false;
      }
      if (!q) return true;
      return (
        t.teacherId.toLowerCase().includes(q) ||
        t.name.toLowerCase().includes(q) ||
        t.email.toLowerCase().includes(q) ||
        t.specialization.toLowerCase().includes(q)
      );
    });
  }, [db.teachers, search, subjectFilter]);

  const openAddModal = () => {
    setEditingTeacher(null);
    setFormError(null);
    setForm({
      teacherId: `PTUT-SET-0${db.teachers.length + 12}`,
      name: '',
      email: '',
      department: 'Software Engineering Technology',
      specialization: '',
      assignedSubjectIds: [],
    });
    setShowModal(true);
  };

  const openEditModal = (teacher: Teacher) => {
    setEditingTeacher(teacher);
    setFormError(null);
    setForm({
      teacherId: teacher.teacherId,
      name: teacher.name,
      email: teacher.email,
      department: teacher.department,
      specialization: teacher.specialization,
      assignedSubjectIds: [...teacher.assignedSubjectIds],
    });
    setShowModal(true);
  };

  const toggleSubjectAssignment = (subjectId: string) => {
    setForm((prev) => ({
      ...prev,
      assignedSubjectIds: prev.assignedSubjectIds.includes(subjectId)
        ? prev.assignedSubjectIds.filter((id) => id !== subjectId)
        : [...prev.assignedSubjectIds, subjectId],
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.teacherId.trim() || !form.name.trim() || !form.email.trim()) {
      setFormError('Teacher ID, full name, and email are required.');
      return;
    }

    const res = editingTeacher
      ? updateTeacher({ ...editingTeacher, ...form })
      : addTeacher(form);

    if (!res.ok) {
      setFormError(res.message);
      return;
    }
    setShowModal(false);
  };

  const handleDelete = (teacher: Teacher) => {
    if (window.confirm(`Remove faculty record for ${teacher.name}?`)) {
      const res = deleteTeacher(teacher.id);
      if (!res.ok) {
        notify('danger', res.message);
      }
    }
  };

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h1 className="h4 fw-bold mb-1">Teacher &amp; Faculty Management</h1>
          <div className="text-muted small">
            Manage faculty profiles, specializations, and subject assignments
          </div>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm fw-semibold no-print"
          onClick={openAddModal}
        >
          <i className="bi bi-person-plus-fill me-1" />
          Add Teacher
        </button>
      </div>

      <div className="ptut-card p-3 no-print">
        <div className="row g-2">
          <div className="col-md-6">
            <div className="input-group input-group-sm">
              <span className="input-group-text bg-light">
                <i className="bi bi-search" />
              </span>
              <input
                type="text"
                className="form-control"
                placeholder="Search by Teacher ID, Name, Email, or Specialization..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="col-md-4">
            <select
              className="form-select form-select-sm"
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
            >
              <option value="ALL">All Assigned Subjects</option>
              {db.subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.code} — {sub.title}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-2">
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary w-100"
              onClick={() => {
                setSearch('');
                setSubjectFilter('ALL');
              }}
            >
              Clear
            </button>
          </div>
        </div>
      </div>

      <div className="ptut-card overflow-hidden">
        <div className="table-responsive">
          <table className="table table-hover ptut-table mb-0">
            <thead>
              <tr>
                <th>Teacher ID</th>
                <th>Faculty Name</th>
                <th>Department &amp; Specialization</th>
                <th>Assigned Subjects</th>
                <th className="text-end no-print">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTeachers.map((tch) => (
                <tr key={tch.id}>
                  <td className="font-monospace fw-semibold text-primary">
                    {tch.teacherId}
                  </td>
                  <td>
                    <div className="fw-semibold">{tch.name}</div>
                    <div className="small text-muted">{tch.email}</div>
                  </td>
                  <td>
                    <div className="small fw-semibold">{tch.department}</div>
                    <div className="small text-muted">{tch.specialization}</div>
                  </td>
                  <td>
                    <div className="d-flex flex-wrap gap-1">
                      {tch.assignedSubjectIds.length === 0 ? (
                        <span className="small text-muted">None assigned</span>
                      ) : (
                        tch.assignedSubjectIds.map((sid) => {
                          const sub = subjectMap.get(sid);
                          return (
                            <span key={sid} className="badge ptut-badge-teal">
                              {sub?.code ?? sid}
                            </span>
                          );
                        })
                      )}
                    </div>
                  </td>
                  <td className="text-end text-nowrap no-print">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-primary me-1"
                      onClick={() => openEditModal(tch)}
                      title="Edit Teacher"
                    >
                      <i className="bi bi-pencil-square" />
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => handleDelete(tch)}
                      title="Delete Teacher"
                    >
                      <i className="bi bi-trash" />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredTeachers.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center text-muted py-4">
                    No teachers match your search criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="ptut-modal-backdrop" role="dialog" aria-modal="true">
          <div className="ptut-modal-dialog">
            <div className="px-4 py-3 border-bottom d-flex align-items-center justify-content-between bg-light">
              <h2 className="h6 fw-bold mb-0">
                {editingTeacher ? 'Edit Faculty Member' : 'Add Faculty Member'}
              </h2>
              <button
                type="button"
                className="btn-close"
                aria-label="Close"
                onClick={() => setShowModal(false)}
              />
            </div>

            <form onSubmit={handleSubmit} className="ptut-modal-body">
              {formError && (
                <div className="alert alert-danger py-2 small">{formError}</div>
              )}
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Teacher ID *</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={form.teacherId}
                    onChange={(e) => setForm({ ...form, teacherId: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Full Name *</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Email *</label>
                  <input
                    type="email"
                    className="form-control form-control-sm"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Department</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                  />
                </div>
                <div className="col-12">
                  <label className="form-label small fw-semibold">Specialization</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={form.specialization}
                    onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                    placeholder="e.g. Cloud Engineering & Distributed Systems"
                  />
                </div>
                <div className="col-12">
                  <label className="form-label small fw-semibold">
                    Assigned Subjects
                  </label>
                  <div className="border rounded p-2 d-flex flex-wrap gap-2 bg-light bg-opacity-50">
                    {db.subjects.map((sub) => {
                      const checked = form.assignedSubjectIds.includes(sub.id);
                      return (
                        <label
                          key={sub.id}
                          className={`btn btn-sm ${
                            checked ? 'btn-primary' : 'btn-outline-secondary'
                          }`}
                        >
                          <input
                            type="checkbox"
                            className="d-none"
                            checked={checked}
                            onChange={() => toggleSubjectAssignment(sub.id)}
                          />
                          {sub.code}
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-sm btn-primary fw-semibold">
                  {editingTeacher ? 'Save Changes' : 'Add Teacher'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
