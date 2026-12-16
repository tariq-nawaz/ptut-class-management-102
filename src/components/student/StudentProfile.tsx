'use client';

import React from 'react';
import { useCms } from '@/context/CmsContext';
import { Student } from '@/types/cms';

export default function StudentProfile({ student }: { student: Student }) {
  const { db } = useCms();

  const studentClass = db.classes.find((c) => c.id === student.classId);
  const enrollments = db.enrollments.filter((e) => e.studentId === student.id);
  const subjectMap = new Map(db.subjects.map((s) => [s.id, s]));

  const enrolledSubjects = enrollments
    .map((e) => ({
      enrollment: e,
      subject: subjectMap.get(e.subjectId),
    }))
    .filter((item) => item.subject !== undefined);

  const totalCredits = enrolledSubjects.reduce(
    (sum, item) => sum + (item.subject?.creditHours ?? 0),
    0
  );

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <h1 className="h4 fw-bold mb-1">Student Profile &amp; Enrollment</h1>
        <div className="text-muted small">
          Official PTUT academic record and active semester course registration
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-5">
          <div className="ptut-card p-4 h-100">
            <div className="d-flex align-items-center gap-3 mb-4 pb-3 border-bottom">
              <div
                className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center fw-bold fs-4"
                style={{ width: 60, height: 60, flexShrink: 0 }}
              >
                {student.name
                  .split(' ')
                  .slice(0, 2)
                  .map((p) => p[0])
                  .join('')}
              </div>
              <div>
                <h2 className="h5 fw-bold mb-0">{student.name}</h2>
                <div className="small text-muted">{student.rollNo}</div>
                <span className="badge bg-success-subtle text-success mt-1">
                  {student.status}
                </span>
              </div>
            </div>

            <dl className="row mb-0 small g-2">
              <dt className="col-5 text-muted">Program</dt>
              <dd className="col-7 fw-semibold">{student.program}</dd>

              <dt className="col-5 text-muted">Class / Section</dt>
              <dd className="col-7 fw-semibold">
                {studentClass?.name ?? 'N/A'} ({studentClass?.shift})
              </dd>

              <dt className="col-5 text-muted">Semester</dt>
              <dd className="col-7">{student.semester}</dd>

              <dt className="col-5 text-muted">Academic Session</dt>
              <dd className="col-7">{studentClass?.academicYear ?? '2023–2027'}</dd>

              <dt className="col-5 text-muted">University Email</dt>
              <dd className="col-7 text-break">{student.email}</dd>

              <dt className="col-5 text-muted">Phone Number</dt>
              <dd className="col-7">{student.phone}</dd>
            </dl>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="ptut-card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h2 className="h6 fw-bold mb-0">Enrolled Subjects</h2>
              <span className="badge ptut-badge-teal">
                {enrolledSubjects.length} Courses · {totalCredits} Credit Hours
              </span>
            </div>

            <div className="table-responsive">
              <table className="table table-hover ptut-table mb-0">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Subject Title</th>
                    <th className="text-center">Credits</th>
                    <th>Enrolled Date</th>
                  </tr>
                </thead>
                <tbody>
                  {enrolledSubjects.map(({ enrollment, subject }) => (
                    <tr key={enrollment.id}>
                      <td className="fw-bold text-primary">{subject?.code}</td>
                      <td>
                        <div className="fw-semibold">{subject?.title}</div>
                        <div className="small text-muted">{subject?.description}</div>
                      </td>
                      <td className="text-center">{subject?.creditHours}</td>
                      <td className="font-monospace small">{enrollment.enrolledAt}</td>
                    </tr>
                  ))}
                  {enrolledSubjects.length === 0 && (
                    <tr>
                      <td colSpan={4} className="text-center text-muted py-4">
                        No active subject enrollments found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
