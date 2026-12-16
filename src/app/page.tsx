'use client';

import React from 'react';
import { CmsProvider, useCms } from '@/context/CmsContext';
import LoginPortal from '@/components/LoginPortal';
import StudentPortal from '@/components/student/StudentPortal';
import AdminPortal from '@/components/admin/AdminPortal';
import ToastBanner from '@/components/common/ToastBanner';

function PortalRouter() {
  const { session, hydrated } = useCms();

  if (!hydrated) {
    return (
      <div className="min-vh-100 d-flex flex-column align-items-center justify-content-center gap-3">
        <div className="spinner-border text-primary" role="status" />
        <div className="small text-muted fw-medium">
          Loading PTUT Class Management System...
        </div>
      </div>
    );
  }

  return (
    <>
      {!session && <LoginPortal />}
      {session?.role === 'student' && <StudentPortal />}
      {session?.role === 'admin' && <AdminPortal />}
      <ToastBanner />
    </>
  );
}

export default function HomePage() {
  return (
    <CmsProvider>
      <PortalRouter />
    </CmsProvider>
  );
}
