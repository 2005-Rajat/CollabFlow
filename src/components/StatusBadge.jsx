import React from "react";

export default function StatusBadge({ status, size = "md" }) {
  if (!status) return null;

  const normalized = status.toLowerCase().replaceAll(" ", "-");
  
  const sizeClasses = {
    sm: "px-2 py-0.5 text-[10px]",
    md: "px-2.5 py-1 text-xs",
    lg: "px-3 py-1.5 text-xs",
  };

  return (
    <span
      className={`status status-${normalized} inline-flex items-center justify-center gap-1.5 font-semibold select-none ${
        sizeClasses[size] || sizeClasses.md
      }`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80 flex-shrink-0" />
      {status}
    </span>
  );
}

export function SampleTag({ text = "Sample creator profile", className = "" }) {
  return (
    <span
      className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 select-none ${className}`}
      title="This data is simulated for academic major project demonstration purposes"
    >
      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 inline-block animate-pulse flex-shrink-0" />
      {text}
    </span>
  );
}
