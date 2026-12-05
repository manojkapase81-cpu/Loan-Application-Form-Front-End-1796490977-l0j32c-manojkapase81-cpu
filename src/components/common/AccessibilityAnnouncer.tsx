// src/components/common/AccessibilityAnnouncer.tsx
import React from 'react';

interface AccessibilityAnnouncerProps {
  message: string;
}

export const AccessibilityAnnouncer: React.FC<AccessibilityAnnouncerProps> = ({ message }) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="sr-only absolute w-px h-px p-0 -m-px overflow-hidden whitespace-nowrap border-0"
    >
      {message}
    </div>
  );
};