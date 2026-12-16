'use client';

import React, { useState } from 'react';
import { useCms } from '@/context/CmsContext';

export interface NavItem {
  id: string;
  label: string;
  icon: string;
  badge?: string | number;
}

interface AppShellProps {
  portalTitle: string;
  navItems: NavItem[];
  activeTab: string;
  onSelectTab: (tabId: string) => void;
  children: React.ReactNode;
}

export default function AppShell({
  portalTitle,
  navItems,
  activeTab,
  onSelectTab,
  children,
}: AppShellProps) {
  const { session, logout, resetDemoData } = useCms();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleNavClick = (id: string) => {
    onSelectTab(id);
    setDrawerOpen(false);
  };

  return (
    <div className="d-flex min-vh-100">
      {drawerOpen && (
        <div
          className="ptut-drawer-backdrop d-lg-none"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      <aside className={`ptut-sidebar d-flex flex-column p-3 ${drawerOpen ? 'open' : ''}`}>
        <div className="d-flex align-items-center justify-content-between mb-3 pb-3 border-bottom border-secondary border-opacity-25">
          <div className="d-flex align-items-center gap-2">
            <div
              className="rounded-3 d-flex align-items-center justify-content-center fw-bold text-white"
              style={{
                width: 40,
                height: 40,
                background: 'linear-gradient(135deg, #0d7a6f, #14b8a6)',
                fontSize: '1rem',
              }}
            >
              P102
            </div>
            <div>
              <div className="fw-bold text-white lh-sm" style={{ fontSize: '0.95rem' }}>
                PTUT CMS
              </div>
              <div className="text-info-emphasis small" style={{ fontSize: '0.72rem', opacity: 0.85 }}>
                Software Eng. Tech
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-outline-light d-lg-none"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close navigation"
          >
            <i className="bi bi-x-lg" />
          </button>
        </div>

        <div className="px-2 py-2 mb-3 rounded-3 bg-white bg-opacity-10">
          <div className="text-uppercase fw-bold text-info" style={{ fontSize: '0.68rem', letterSpacing: '0.06em' }}>
            {portalTitle}
          </div>
          <div className="fw-semibold text-white text-truncate mt-1" style={{ fontSize: '0.88rem' }}>
            {session?.displayName}
          </div>
          <div className="text-light opacity-75 text-truncate" style={{ fontSize: '0.73rem' }}>
            {session?.title}
          </div>
        </div>

        <nav className="d-flex flex-column gap-1 flex-grow-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`ptut-nav-btn ${activeTab === item.id ? 'active' : ''}`}
            >
              <i className={`bi ${item.icon}`} />
              <span className="flex-grow-1">{item.label}</span>
              {item.badge !== undefined && item.badge !== 0 && (
                <span className="badge rounded-pill bg-warning text-dark">
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="pt-3 mt-3 border-top border-secondary border-opacity-25 d-flex flex-column gap-2">
          <button
            type="button"
            className="btn btn-sm btn-outline-light bg-white bg-opacity-10 border-0 text-start d-flex align-items-center gap-2"
            onClick={() => {
              if (window.confirm('Restore all PTUT students, teachers, schedules, and attendance records to the initial seeded demo data?')) {
                resetDemoData();
              }
            }}
          >
            <i className="bi bi-arrow-counterclockwise" />
            <span>Reset Demo Data</span>
          </button>
          <button
            type="button"
            className="btn btn-sm btn-danger bg-opacity-75 text-start d-flex align-items-center gap-2"
            onClick={logout}
          >
            <i className="bi bi-box-arrow-right" />
            <span>Sign Out</span>
          </button>
          <div className="small text-light opacity-50 px-1 pt-1" style={{ fontSize: '0.7rem' }}>
            Project #102 · Dr. Zaigham Mushtaq
          </div>
        </div>
      </aside>

      <div className="flex-grow-1 d-flex flex-column min-w-0">
        <header className="ptut-topbar bg-white border-bottom px-3 px-md-4 py-3 d-flex align-items-center justify-content-between gap-3 sticky-top">
          <div className="d-flex align-items-center gap-3 min-w-0">
            <button
              type="button"
              className="btn btn-outline-secondary d-lg-none"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
            >
              <i className="bi bi-list fs-5" />
            </button>
            <div className="min-w-0">
              <div className="fw-bold text-dark text-truncate" style={{ fontSize: '1.05rem' }}>
                Punjab Tianjin University of Technology (PTUT)
              </div>
              <div className="text-muted small text-truncate">
                Dept. of Software Engineering Technology · {portalTitle}
              </div>
            </div>
          </div>

          <div className="d-flex align-items-center gap-2 flex-shrink-0">
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary d-none d-sm-inline-flex align-items-center gap-1"
              onClick={() => window.print()}
            >
              <i className="bi bi-printer" />
              <span>Print</span>
            </button>
            <button
              type="button"
              className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1"
              onClick={logout}
            >
              <i className="bi bi-box-arrow-right" />
              <span className="d-none d-md-inline">Switch Portal</span>
            </button>
          </div>
        </header>

        <main className="ptut-main-content flex-grow-1 p-3 p-md-4">
          <div className="print-only-header mb-3 pb-2 border-bottom">
            <h4 className="fw-bold mb-0">
              Punjab Tianjin University of Technology (PTUT)
            </h4>
            <div className="small text-muted">
              Department of Software Engineering Technology · Class Management System (Project #102) · Supervisor: Dr. Zaigham Mushtaq
            </div>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
