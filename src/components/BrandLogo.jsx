import React from "react";

/**
 * BrandLogo Component
 * Prominently displays the official CollabFlow "CF" gradient ribbon logo.
 * Preserves the ribbon mark's natural aspect ratio for maximum visual impact,
 * with pixel-perfect vertical centering and responsive scaling.
 */
export default function BrandLogo({
  variant = "full", // "full" | "icon-only" | "stacked"
  size = "md",      // "xs" | "sm" | "md" | "lg" | "xl"
  theme = "auto",   // "light" | "dark" | "auto"
  className = "",
  showBadge = false,
  badgeText = "AIDA",
}) {
  const sizeMap = {
    xs: { h: 22, font: "text-sm", badge: "text-[9px]" },
    sm: { h: 30, font: "text-base", badge: "text-[10px]" },
    md: { h: 38, font: "text-lg", badge: "text-[10px]" },
    lg: { h: 48, font: "text-xl", badge: "text-xs" },
    xl: { h: 60, font: "text-2xl", badge: "text-xs" },
  };

  const currentSize =
    typeof size === "string"
      ? sizeMap[size] || sizeMap.md
      : { h: size, font: "text-base", badge: "text-[10px]" };

  const isDark = theme === "dark";
  const textColor = isDark
    ? "text-white"
    : theme === "light"
    ? "text-slate-900"
    : "text-slate-900 dark:text-white";

  return (
    <div
      className={`inline-flex items-center select-none ${
        variant === "stacked" ? "flex-col justify-center text-center gap-2" : "gap-3"
      } ${className}`}
    >
      {/* Official CF Ribbon Mark */}
      <div
        className="relative flex items-center justify-center flex-shrink-0 transition-transform duration-200 hover:scale-105"
        style={{
          height: `${currentSize.h}px`,
        }}
      >
        <img
          src="/logo-mark.png"
          alt="CollabFlow CF Logo"
          className="h-full w-auto object-contain filter drop-shadow-[0_2px_10px_rgba(102,87,232,0.4)]"
          loading="eager"
        />
      </div>

      {/* Brand Wordmark */}
      {variant !== "icon-only" && (
        <div className="flex items-center gap-2 leading-none">
          <span
            className={`font-display font-extrabold tracking-tight ${currentSize.font} ${textColor}`}
          >
            Collab<span className="text-purple-600 dark:text-purple-400">Flow</span>
          </span>

          {showBadge && (
            <span
              className={`px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider bg-purple-500/10 text-purple-600 dark:text-purple-300 border border-purple-500/20 ${currentSize.badge}`}
            >
              {badgeText}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
