import React from "react";

/**
 * SectionHeader component
 * Standardizes typography scale, centering, eyebrow badges,
 * and subtitle max-widths across all landing sections.
 */
export default function SectionHeader({
  eyebrow,
  title,
  subtitle,
  className = "",
  centered = true,
}) {
  return (
    <div
      className={`max-w-2xl mb-12 sm:mb-16 ${
        centered ? "mx-auto text-center" : "text-left"
      } ${className}`}
    >
      {eyebrow && (
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-purple-500/10 text-purple-300 border border-purple-500/20 mb-4 select-none">
          {eyebrow}
        </div>
      )}
      <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white mb-4 leading-tight">
        {title}
      </h2>
      {subtitle && (
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl mx-auto">
          {subtitle}
        </p>
      )}
    </div>
  );
}
