import React, { useState } from "react";

// Soft, warm pastel palettes for graceful fallback initials
const FALLBACK_PALETTES = [
  { bg: "#ede9fe", text: "#6d28d9" }, // soft purple
  { bg: "#e0f2fe", text: "#0369a1" }, // soft blue
  { bg: "#fce7f3", text: "#be185d" }, // soft pink
  { bg: "#fef3c7", text: "#b45309" }, // soft amber
  { bg: "#dcfce7", text: "#15803d" }, // soft green
  { bg: "#ffedd5", text: "#c2410c" }, // soft orange
  { bg: "#f1f5f9", text: "#334155" }, // soft slate
];

function getPalette(name = "") {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % FALLBACK_PALETTES.length;
  return FALLBACK_PALETTES[index];
}

function getInitials(name = "") {
  if (!name) return "CF";
  const parts = name.trim().split(" ");
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * HumanAvatar
 * Renders local royalty-free creator or user photos with fixed aspect ratio,
 * lazy-loading, proper alt tags, and an accessible graceful initials fallback.
 */
export default function HumanAvatar({
  src,
  alt = "User avatar",
  name = "",
  size = 44,
  className = "",
  rounded = "12px",
}) {
  const [hasError, setHasError] = useState(!src);
  const palette = getPalette(name || alt);
  const initials = getInitials(name || alt);

  if (hasError || !src) {
    return (
      <div
        className={`inline-flex items-center justify-center font-bold select-none ${className}`}
        style={{
          width: size,
          height: size,
          minWidth: size,
          borderRadius: rounded,
          backgroundColor: palette.bg,
          color: palette.text,
          fontSize: Math.max(11, Math.round(size * 0.38)),
        }}
        title={name || alt}
        aria-label={alt}
        role="img"
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      width={size}
      height={size}
      onError={() => setHasError(true)}
      className={`object-cover ${className}`}
      style={{
        width: size,
        height: size,
        borderRadius: rounded,
        flexShrink: 0,
        aspectRatio: "1 / 1",
      }}
    />
  );
}
