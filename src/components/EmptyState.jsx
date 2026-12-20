import React from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";

export default function EmptyState({
  image = "/images/empty-states/empty-campaigns.svg",
  title = "Nothing here yet",
  description = "Let's get this started together.",
  actionLabel,
  actionTo,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center p-8 sm:p-12 text-center bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl max-w-lg mx-auto my-6 shadow-sm">
      <img
        src={image}
        alt={title}
        className="w-48 h-36 object-contain mb-4 select-none opacity-95"
      />
      <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 mb-1.5">
        {title}
      </h3>
      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-6 leading-relaxed">
        {description}
      </p>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="button button-primary inline-flex items-center gap-2"
        >
          <Plus size={16} />
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionTo && (
        <button
          onClick={onAction}
          className="button button-primary inline-flex items-center gap-2"
        >
          <Plus size={16} />
          {actionLabel}
        </button>
      )}
    </div>
  );
}
