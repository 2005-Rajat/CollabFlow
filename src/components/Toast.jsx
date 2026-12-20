import React, { useEffect } from "react";
import { CheckCircle2, Sparkles, X } from "lucide-react";

export default function Toast({
  show,
  onClose,
  title = "Nicely done!",
  message = "Your changes have been saved.",
  type = "celebration",
}) {
  useEffect(() => {
    if (show) {
      const timer = setTimeout(() => {
        onClose();
      }, 4500);
      return () => clearTimeout(timer);
    }
  }, [show, onClose]);

  if (!show) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-start gap-3 p-4 bg-white border border-slate-200/90 rounded-xl shadow-xl shadow-slate-900/10 max-w-sm animate-bounce-short">
      <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
        {type === "celebration" ? <Sparkles size={20} /> : <CheckCircle2 size={20} />}
      </div>
      <div className="flex-1 min-w-0 pr-2">
        <h4 className="text-xs font-bold text-slate-900 mb-0.5">{title}</h4>
        <p className="text-xs text-slate-600 leading-relaxed">{message}</p>
      </div>
      <button
        onClick={onClose}
        className="text-slate-400 hover:text-slate-600 p-1"
        aria-label="Dismiss toast"
      >
        <X size={15} />
      </button>
    </div>
  );
}
