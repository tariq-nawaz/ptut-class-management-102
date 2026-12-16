'use client';

import React, { useMemo, useState } from 'react';
import { useCms } from '@/context/CmsContext';
import { Student, StudentStatus } from '@/types/cms';

interface StudentFormState {
  rollNo: string;
  name: string;
  email: string;
  phone: string;
  classId: string;
  status: StudentStatus;
  semester: string;
  program: string;
}

export default function StudentManager() {
  const { db, addStudent, updateStudent, deleteStudent } = useCms();

  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [showModal, setShowModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [form, setForm] = useState<StudentFormState>({
    rollNo: '',
    name: '',
    email: '',
    phone: '',
    classId: db.classes[0]?.id ?? '',
    status: 'Active',
    semester: '5th Semester',
    program: 'B.Sc. Software Engineering Technology',
  });

  const classMap = useMemo(
    () => new Map(db.classes.map((c) => [c.id, c])),
    [db.classes]
  );

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return db.students.filter((st) => {
      if (classFilter !== 'ALL' && st.classId !== classFilter) return false;
      if (statusFilter !== 'ALL' && st.status !== statusFilter) return false;
      if (!q) return true;
      return (
        st.rollNo.toLowerCase().includes(q) ||
        st.name.toLowerCase().includes(q) ||
        st.email.toLowerCase().includes(q) ||
        st.phone.toLowerCase().includes(q)
      );
    });
  }, [classFilter, db.students, search, statusFilter]);

  const openAddModal = () => {
    setEditingStudent(null);
    setFormError(null);
    const defaultClass = db.classes[0];
    setForm({
      rollNo: `PTUT-BSET-F23-${String(db.students.length + 21).padStart(3, '0')}`,
      name: '',
      email: '',
      phone: '+92-300-',
      classId: defaultClass?.id ?? '',
      status: 'Active',
      semester: defaultClass?.semester ?? '5th Semester',
      program: defaultClass?.program ?? 'B.Sc. Software Engineering Technology',
    });
    setShowModal(true);
  };

  const openEditModal = (student: Student) => {
    setEditingStudent(student);
    setFormError(null);
    setForm({
      rollNo: student.rollNo,
      name: student.name,
      email: student.email,
      phone: student.phone,
      classId: student.classId,
      status: student.status,
      semester: student.semester,
      program: student.program,
    });
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.rollNo.trim() || !form.name.trim() || !form.email.trim()) {
      setFormError('Roll number, full name, and email are required.');
      return;
    }

    const res = editingStudent
      ? updateStudent({ ...editingStudent, ...form })
      : addStudent(form);

    if (!res.ok) {
      setFormError(res.message);
      return;
    }
    setShowModal(false);
  };

  const handleDelete = (student: Student) => {
    if (
      window.confirm(
        `Delete student ${student.name} (${student.rollNo})? Their linked enrollments and attendance records will also be removed.`
      )
    ) {
      deleteStudent(student.id);
    }
  };

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h1 className="h4 fw-bold mb-1">Student Management</h1>
          <div className="text-muted small">
            Manage PTUT student profiles, registration numbers, sections, and academic status
          </div>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm fw-semibold no-print"
          onClick={openAddModal}
        >
          <i className="bi bi-person-plus-fill me-1" />
          Add Student
        </button>
      </div>

      {/* Filters */}
      <div className="ptut-card p-3 no-print">
        <div className="row g-2">
          <div className="col-md-5">
            <div className="input-group input-group-sm">
              <span className="input-group-text bg-light">
                <i className="bi bi-search" />
              </span>
              <input
                type="text"
                className="form-control"
                placeholder="Search by Roll No, Name, Email, or Phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="col-md-3">
            <select
              className="form-select form-select-sm"
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
            >
              <option value="ALL">All Classes / Sections</option>
              {db.classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.name} ({cls.semester})
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-2">
            <select
              className="form-select form-select-sm"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Statuses</option>
              <option value="Active">Active</option>
              <option value="On Leave">On Leave</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
          <div className="col-md-2">
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary w-100"
              onClick={() => {
                setSearch('');
                setClassFilter('ALL');
                setStatusFilter('ALL');
              }}
            >
              Clear
            </button>
          </div>
        </div>
      </div>

      {/* Student Table */}
      <div className="ptut-card overflow-hidden">
        <div className="table-responsive">
          <table className="table table-hover ptut-table mb-0">
            <thead>
              <tr>
                <th>Roll / Reg. No</th>
                <th>Student Name</th>
                <th>Contact</th>
                <th>Class / Section</th>
                <th>Status</th>
                <th className="text-end no-print">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((st) => {
                const cls = classMap.get(st.classId);
                const statusBadge =
                  st.status === 'Active'
                    ? 'bg-success-subtle text-success'
                    : st.status === 'On Leave'
                      ? 'bg-warning-subtle text-warning-emphasis'
                      : 'bg-secondary-subtle text-secondary';
                return (
                  <tr key={st.id}>
                    <td className="font-monospace fw-semibold text-primary">
                      {st.rollNo}
                    </td>
                    <td>
                      <div className="fw-semibold">{st.name}</div>
                      <div className="small text-muted">{st.semester}</div>
                    </td>
                    <td>
                      <div className="small">{st.email}</div>
                      <div className="small text-muted">{st.phone}</div>
                    </td>
                    <td>
                      <span className="badge ptut-badge-teal">
                        {cls?.name ?? 'Unassigned'}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${statusBadge}`}>{st.status}</span>
                    </td>
                    <td className="text-end text-nowrap no-print">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary me-1"
                        onClick={() => openEditModal(st)}
                        title="Edit Student"
                      >
                        <i className="bi bi-pencil-square" />
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDelete(st)}
                        title="Delete Student"
                      >
                        <i className="bi bi-trash" />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filteredStudents.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center text-muted py-4">
                    No student records match your search/filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="ptut-modal-backdrop" role="dialog" aria-modal="true">
          <div className="ptut-modal-dialog">
            <div className="px-4 py-3 border-bottom d-flex align-items-center justify-content-between bg-light">
              <h2 className="h6 fw-bold mb-0">
                {editingStudent ? 'Edit Student Record' : 'Add New Student'}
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
                  <label className="form-label small fw-semibold">
                    Roll / Registration Number *
                  </label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={form.rollNo}
                    onChange={(e) => setForm({ ...form, rollNo: e.target.value })}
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
                  <label className="form-label small fw-semibold">Phone</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Class / Section *</label>
                  <select
                    className="form-select form-select-sm"
                    value={form.classId}
                    onChange={(e) => {
                      const cls = classMap.get(e.target.value);
                      setForm({
                        ...form,
                        classId: e.target.value,
                        semester: cls?.semester ?? form.semester,
                        program: cls?.program ?? form.program,
                      });
                    }}
                    required
                  >
                    {db.classes.map((cls) => (
                      <option key={cls.id} value={cls.id}>
                        {cls.name} — {cls.semester}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Status</label>
                  <select
                    className="form-select form-select-sm"
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value as StudentStatus })
                    }
                  >
                    <option value="Active">Active</option>
                    <option value="On Leave">On Leave</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Semester</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={form.semester}
                    onChange={(e) => setForm({ ...form, semester: e.target.value })}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Program</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={form.program}
                    onChange={(e) => setForm({ ...form, program: e.target.value })}
                  />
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
                  {editingStudent ? 'Save Changes' : 'Add Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
