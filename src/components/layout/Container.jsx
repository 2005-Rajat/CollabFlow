import React from "react";

/**
 * Container component
 * Enforces unified max-width (~1240px), horizontal centering, and responsive padding
 * across all landing page and full-width views.
 */
export default function Container({ children, className = "" }) {
  return (
    <div className={`w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 ${className}`}>
      {children}
    </div>
  );
}
