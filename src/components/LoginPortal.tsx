'use client';

import React, { useState } from 'react';
import { DEMO_ACCOUNTS } from '@/data/seedData';
import { useCms } from '@/context/CmsContext';
import { PortalRole } from '@/types/cms';

export default function LoginPortal() {
  const { loginWithCredentials, loginWithDemoAccount, db } = useCms();
  const [selectedRole, setSelectedRole] = useState<PortalRole>('admin');
  const [email, setEmail] = useState('zaigham.mushtaq@ptut.edu.pk');
  const [password, setPassword] = useState('PTUT@Admin2026');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleRoleSwitch = (role: PortalRole) => {
    setSelectedRole(role);
    setErrorMsg(null);
    const defaultAcc = DEMO_ACCOUNTS.find((a) => a.role === role);
    if (defaultAcc) {
      setEmail(defaultAcc.email);
      setPassword(defaultAcc.password);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = loginWithCredentials(email, password, selectedRole);
    if (!res.ok) {
      setErrorMsg(res.message);
    } else {
      setErrorMsg(null);
    }
  };

  const adminAccounts = DEMO_ACCOUNTS.filter((a) => a.role === 'admin');
  const studentAccounts = DEMO_ACCOUNTS.filter((a) => a.role === 'student');

  return (
    <div className="min-vh-100 d-flex flex-column">
      <div className="ptut-gradient-hero text-white py-4 py-lg-5 px-3">
        <div className="container">
          <div className="row align-items-center g-4">
            <div className="col-lg-7">
              <div className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill bg-white bg-opacity-10 border border-white border-opacity-25 small mb-3">
                <i className="bi bi-mortarboard-fill text-info" />
                <span>Project #102 · Academic Operations Platform</span>
              </div>
              <h1 className="display-6 fw-bold mb-2">
                Class Management System
              </h1>
              <p className="lead text-light opacity-90 mb-3" style={{ fontSize: '1.08rem' }}>
                Punjab Tianjin University of Technology (PTUT) — Department of Software Engineering Technology
              </p>
              <div className="d-flex flex-wrap gap-3 small text-light opacity-85">
                <span>
                  <i className="bi bi-person-badge me-1 text-info" />
                  Supervised by <strong>Dr. Zaigham Mushtaq</strong>
                </span>
                <span>
                  <i className="bi bi-shield-check me-1 text-info" />
                  Zero Scheduling Conflicts
                </span>
                <span>
                  <i className="bi bi-graph-up-arrow me-1 text-info" />
                  Real-Time Attendance Analytics
                </span>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="row g-2">
                <div className="col-6 col-sm-3 col-lg-6">
                  <div className="p-3 rounded-3 bg-white bg-opacity-10 border border-white border-opacity-10">
                    <div className="h4 fw-bold mb-0">{db.students.length}</div>
                    <div className="small opacity-75">Enrolled Students</div>
                  </div>
                </div>
                <div className="col-6 col-sm-3 col-lg-6">
                  <div className="p-3 rounded-3 bg-white bg-opacity-10 border border-white border-opacity-10">
                    <div className="h4 fw-bold mb-0">{db.teachers.length}</div>
                    <div className="small opacity-75">Faculty Members</div>
                  </div>
                </div>
                <div className="col-6 col-sm-3 col-lg-6">
                  <div className="p-3 rounded-3 bg-white bg-opacity-10 border border-white border-opacity-10">
                    <div className="h4 fw-bold mb-0">{db.subjects.length}</div>
                    <div className="small opacity-75">BSET Subjects</div>
                  </div>
                </div>
                <div className="col-6 col-sm-3 col-lg-6">
                  <div className="p-3 rounded-3 bg-white bg-opacity-10 border border-white border-opacity-10">
                    <div className="h4 fw-bold mb-0">{db.schedules.length}</div>
                    <div className="small opacity-75">Weekly Classes</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container my-4 my-lg-5 flex-grow-1">
        <div className="row g-4 align-items-start">
          {/* Unified Login Form */}
          <div className="col-lg-5">
            <div className="ptut-card p-4">
              <h2 className="h5 fw-bold mb-1">Unified Portal Sign In</h2>
              <p className="text-muted small mb-3">
                Select your role or use one-click demo access to enter immediately.
              </p>

              <div className="btn-group w-100 mb-4" role="group" aria-label="Portal Role">
                <button
                  type="button"
                  className={`btn ${
                    selectedRole === 'admin'
                      ? 'btn-primary fw-semibold'
                      : 'btn-outline-secondary'
                  }`}
                  onClick={() => handleRoleSwitch('admin')}
                >
                  <i className="bi bi-building-gear me-2" />
                  Admin / Teacher
                </button>
                <button
                  type="button"
                  className={`btn ${
                    selectedRole === 'student'
                      ? 'btn-primary fw-semibold'
                      : 'btn-outline-secondary'
                  }`}
                  onClick={() => handleRoleSwitch('student')}
                >
                  <i className="bi bi-person-workspace me-2" />
                  Student Portal
                </button>
              </div>

              {errorMsg && (
                <div className="alert alert-danger py-2 small d-flex align-items-center gap-2" role="alert">
                  <i className="bi bi-exclamation-circle-fill" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="loginEmail" className="form-label small fw-semibold">
                    PTUT Institutional Email
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-light">
                      <i className="bi bi-envelope" />
                    </span>
                    <input
                      id="loginEmail"
                      type="email"
                      className="form-control"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@ptut.edu.pk"
                      required
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label htmlFor="loginPassword" className="form-label small fw-semibold">
                    Password
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-light">
                      <i className="bi bi-lock" />
                    </span>
                    <input
                      id="loginPassword"
                      type={showPassword ? 'text' : 'password'}
                      className="form-control"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                      required
                    />
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`} />
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-100 py-2 fw-semibold"
                >
                  <i className="bi bi-box-arrow-in-right me-2" />
                  Sign In to {selectedRole === 'admin' ? 'Admin / Teacher Portal' : 'Student Portal'}
                </button>
              </form>
            </div>
          </div>

          {/* Quick Demo Access Cards */}
          <div className="col-lg-7">
            <div className="ptut-card p-4">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <div>
                  <h2 className="h5 fw-bold mb-1">Quick Demo Access</h2>
                  <p className="text-muted small mb-0">
                    Pre-seeded PTUT Software Engineering Technology accounts with live persistent data.
                  </p>
                </div>
                <span className="badge ptut-badge-teal px-3 py-2">Instant Login</span>
              </div>

              <div className="mb-4">
                <div className="text-uppercase small fw-bold text-primary mb-2">
                  <i className="bi bi-shield-lock me-1" /> Admin & Faculty Accounts
                </div>
                <div className="row g-3">
                  {adminAccounts.map((acc) => (
                    <div key={acc.id} className="col-md-6">
                      <div className="border rounded-3 p-3 h-100 d-flex flex-column justify-content-between bg-light bg-opacity-50">
                        <div>
                          <div className="fw-bold text-dark">{acc.displayName}</div>
                          <div className="small text-muted mb-2">{acc.title}</div>
                          <div className="small font-monospace bg-white border rounded px-2 py-1 mb-1 text-truncate">
                            {acc.email}
                          </div>
                          <div className="small font-monospace bg-white border rounded px-2 py-1 mb-3">
                            Pass: <strong>{acc.password}</strong>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary fw-semibold w-100"
                          onClick={() => loginWithDemoAccount(acc.id)}
                        >
                          <i className="bi bi-lightning-charge-fill me-1" />
                          Enter Admin / Teacher Portal
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-uppercase small fw-bold text-success mb-2">
                  <i className="bi bi-mortarboard me-1" /> Student Accounts
                </div>
                <div className="row g-3">
                  {studentAccounts.map((acc, idx) => (
                    <div key={acc.id} className="col-md-6">
                      <div className="border rounded-3 p-3 h-100 d-flex flex-column justify-content-between bg-light bg-opacity-50">
                        <div>
                          <div className="d-flex align-items-center justify-content-between gap-2">
                            <div className="fw-bold text-dark">{acc.displayName}</div>
                            {idx === 0 && (
                              <span className="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle">
                                Low-Attendance Demo
                              </span>
                            )}
                          </div>
                          <div className="small text-muted mb-2">{acc.title}</div>
                          <div className="small font-monospace bg-white border rounded px-2 py-1 mb-1 text-truncate">
                            {acc.email}
                          </div>
                          <div className="small font-monospace bg-white border rounded px-2 py-1 mb-3">
                            Pass: <strong>{acc.password}</strong>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="btn btn-sm btn-success fw-semibold w-100"
                          onClick={() => loginWithDemoAccount(acc.id)}
                        >
                          <i className="bi bi-lightning-charge-fill me-1" />
                          Enter Student Portal
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer className="bg-white border-top py-3 text-center small text-muted">
        Punjab Tianjin University of Technology (PTUT) · Department of Software Engineering Technology · Class Management System (Project #102)
      </footer>
    </div>
  );
}
