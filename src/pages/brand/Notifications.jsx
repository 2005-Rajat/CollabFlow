import React from "react";
import { Bell, Check } from "lucide-react";
import WorkspaceLayout from "../../layouts/WorkspaceLayout";
import { useAppContext } from "../../context/AppContext";

export default function BrandNotifications() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useAppContext();
  return <WorkspaceLayout area="brand">
    <div className="page-header">
      <div><p className="eyebrow">Workspace activity</p><h1>Notifications</h1><p className="page-description">Campaign updates, creator responses and deliverable review activity.</p></div>
      <button className="button button-secondary" onClick={markAllNotificationsRead}><Check size={15}/> Mark all as read</button>
    </div>
    <section className="panel p-4">
      {notifications.length ? notifications.map((item) => <button key={item.id} onClick={() => markNotificationRead(item.id)} className={`w-full text-left flex items-start gap-3 p-4 rounded-xl border-b last:border-0 ${item.unread ? "bg-violet-50/70" : ""}`}>
        <span className="w-9 h-9 rounded-full grid place-items-center bg-violet-100 text-violet-700"><Bell size={16}/></span>
        <span className="min-w-0 flex-1"><strong className="block text-sm">{item.title}</strong><span className="block text-sm text-slate-500 mt-1">{item.message}</span><small className="text-slate-400">{item.time}</small></span>
        {item.unread && <i className="w-2 h-2 rounded-full bg-violet-600 mt-2"/>}
      </button>) : <div className="py-12 text-center text-slate-500"><Bell size={28} className="mx-auto mb-3 opacity-50"/><strong>No notifications yet</strong><p className="text-sm mt-1">New collaboration activity will appear here.</p></div>}
    </section>
  </WorkspaceLayout>;
}
