'use client';

import React from 'react';
import { useCms } from '@/context/CmsContext';

export default function ToastBanner() {
  const { toasts, dismissToast } = useCms();

  if (toasts.length === 0) return null;

  return (
    <div
      className="ptut-toast-stack position-fixed bottom-0 end-0 p-3 d-flex flex-column gap-2"
      style={{ zIndex: 1080, maxWidth: '400px', width: '100%' }}
    >
      {toasts.map((toast) => {
        const iconMap = {
          success: 'bi-check-circle-fill text-success',
          danger: 'bi-exclamation-octagon-fill text-danger',
          warning: 'bi-exclamation-triangle-fill text-warning',
          info: 'bi-info-circle-fill text-primary',
        };
        const borderMap = {
          success: 'border-success',
          danger: 'border-danger',
          warning: 'border-warning',
          info: 'border-primary',
        };
        return (
          <div
            key={toast.id}
            className={`bg-white border-start border-4 ${borderMap[toast.type]} rounded-3 shadow-lg p-3 d-flex align-items-start gap-2`}
            role="alert"
          >
            <i className={`bi ${iconMap[toast.type]} fs-5 mt-1`} />
            <div className="flex-grow-1 small fw-medium text-dark">{toast.text}</div>
            <button
              type="button"
              className="btn-close btn-sm"
              aria-label="Close notification"
              onClick={() => dismissToast(toast.id)}
            />
          </div>
        );
      })}
    </div>
  );
}
