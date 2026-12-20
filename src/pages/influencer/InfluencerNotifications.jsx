import React from "react";
import { Bell, CheckCircle2, Clock, Check } from "lucide-react";
import WorkspaceLayout from "../../layouts/WorkspaceLayout";
import { useAppContext } from "../../context/AppContext";
import { SampleTag } from "../../components/StatusBadge";

export default function InfluencerNotifications() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useAppContext();

  return (
    <WorkspaceLayout area="influencer">
      <div className="page-header mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="eyebrow !mb-0">Activity Center</span>
              <SampleTag text="Real-time Dispatch" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Notifications & Alerts
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xl mt-1">
              Deliverable approvals, incoming collaboration offers, and payout updates.
            </p>
          </div>

          <button
            onClick={markAllNotificationsRead}
            className="btn-secondary !text-xs !py-2 !px-3.5 flex items-center gap-1.5 self-start sm:self-auto"
          >
            <Check size={14} /> Mark all as read
          </button>
        </div>
      </div>

      <div className="panel p-5 max-w-3xl">
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {notifications.map((n) => (
            <div
              key={n.id}
              onClick={() => markNotificationRead(n.id)}
              className={`py-3.5 px-3 rounded-xl transition-colors cursor-pointer flex items-start justify-between gap-4 ${
                n.unread
                  ? "bg-purple-50/60 dark:bg-purple-950/30"
                  : "hover:bg-slate-50 dark:hover:bg-slate-800/40"
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                    n.unread
                      ? "bg-purple-600 text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                  }`}
                >
                  <Bell size={14} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                    {n.title}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                    {n.message}
                  </p>
                  <span className="text-[10px] text-slate-400 mt-1 block font-mono">
                    {n.time}
                  </span>
                </div>
              </div>

              {n.unread && (
                <span className="w-2 h-2 rounded-full bg-purple-600 shrink-0 mt-2" />
              )}
            </div>
          ))}
        </div>
      </div>
    </WorkspaceLayout>
  );
}
