import React from "react";

/**
 * Section component
 * Enforces uniform vertical rhythm (clamp(64px, 8vw, 120px)),
 * scroll margin for sticky navigation, and relative z-index stacking.
 */
export default function Section({
  id,
  children,
  className = "",
  noPadding = false,
}) {
  return (
    <section
      id={id}
      className={`relative w-full scroll-mt-24 z-10 ${
        noPadding ? "" : "py-16 sm:py-20 lg:py-28"
      } ${className}`}
    >
      {children}
    </section>
  );
}
