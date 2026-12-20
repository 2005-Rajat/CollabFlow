import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Megaphone,
  ClipboardCheck,
  Tag,
  ArrowRight,
  Filter,
} from "lucide-react";
import WorkspaceLayout from "../../layouts/WorkspaceLayout";
import { useAppContext } from "../../context/AppContext";
import HumanAvatar from "../../components/HumanAvatar";
import StatusBadge, { SampleTag } from "../../components/StatusBadge";

export default function CampaignCalendarPage() {
  const { campaigns, deliverables } = useAppContext();
  const [selectedMonth, setSelectedMonth] = useState("2026-09");
  const [selectedEvent, setSelectedEvent] = useState(null);

  // Collect calendar events from campaigns and deliverables
  const events = [];

  campaigns.forEach((camp) => {
    if (camp.startDate) {
      events.push({
        id: `camp-start-${camp.id}`,
        title: `${camp.name} Launch`,
        date: camp.startDate,
        type: "campaign_start",
        campaignName: camp.name,
        badge: "Launch",
        color: "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300 border-purple-200 dark:border-purple-800",
        details: camp,
      });
    }
    if (camp.endDate) {
      events.push({
        id: `camp-end-${camp.id}`,
        title: `${camp.name} Wrap-up`,
        date: camp.endDate,
        type: "campaign_end",
        campaignName: camp.name,
        badge: "Deadline",
        color: "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800",
        details: camp,
      });
    }
  });

  deliverables.forEach((del) => {
    if (del.dueDate) {
      events.push({
        id: `del-due-${del.id}`,
        title: `${del.influencer}: ${del.title}`,
        date: del.dueDate,
        type: "deliverable_due",
        campaignName: del.campaign,
        badge: del.type || "Content Due",
        color: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300 border-amber-200 dark:border-amber-800",
        details: del,
      });
    }
  });

  // Sort events chronologically
  const sortedEvents = [...events].sort((a, b) => new Date(a.date) - new Date(b.date));

  return (
    <WorkspaceLayout area="brand">
      <div className="page-header mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="eyebrow !mb-0">Timeline Tracking</span>
              <SampleTag text="Milestones & Deadlines" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Campaign Calendar
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xl mt-1">
              Synchronized timeline of campaign launches, deliverable submissions, and scheduled content deadlines.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link to="/brand/campaigns" className="btn-secondary !text-xs !py-2 !px-3.5">
              Portfolio View
            </Link>
            <Link to="/brand/campaigns/create" className="btn-primary !text-xs !py-2 !px-4">
              Schedule Campaign
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Event List / Timeline */}
        <section className="panel p-5 lg:col-span-2">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <CalendarIcon size={18} className="text-purple-600" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                Upcoming Timeline Milestones ({sortedEvents.length})
              </h2>
            </div>
            <span className="text-xs text-slate-400 font-mono">Q3 – Q4 2026</span>
          </div>

          <div className="space-y-3">
            {sortedEvents.map((ev) => (
              <div
                key={ev.id}
                onClick={() => setSelectedEvent(ev)}
                className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
                  selectedEvent?.id === ev.id
                    ? "border-purple-600 bg-purple-50/50 dark:bg-purple-950/30 shadow-md"
                    : "border-slate-200/90 dark:border-slate-800 hover:border-purple-300 dark:hover:border-purple-800 bg-white dark:bg-slate-900"
                }`}
              >
                <div className="flex items-start sm:items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex flex-col items-center justify-center font-bold text-[11px] shrink-0 border border-purple-200/60 dark:border-purple-800/60">
                    <span className="text-[10px] uppercase font-normal text-slate-400">
                      {new Date(ev.date).toLocaleDateString("en-US", { month: "short" })}
                    </span>
                    <span className="text-sm leading-none mt-0.5">
                      {new Date(ev.date).getDate()}
                    </span>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${ev.color}`}>
                        {ev.badge}
                      </span>
                      <span className="text-slate-400 text-[11px] font-mono">{ev.date}</span>
                    </div>
                    <strong className="text-sm text-slate-900 dark:text-white block font-semibold">
                      {ev.title}
                    </strong>
                    <span className="text-[11px] text-slate-500">{ev.campaignName}</span>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn-secondary !text-xs !py-1 !px-2.5 self-start sm:self-auto shrink-0"
                >
                  View Details
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Selected Event Detail Panel */}
        <section className="panel p-5">
          <div className="pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Milestone Details
            </h2>
            <p className="text-xs text-slate-500">Inspection & deliverables status</p>
          </div>

          {selectedEvent ? (
            <div className="space-y-4 text-xs">
              <div className="p-3.5 rounded-xl bg-purple-50/60 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/50">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${selectedEvent.color} inline-block mb-1.5`}>
                  {selectedEvent.badge}
                </span>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {selectedEvent.title}
                </h3>
                <span className="text-xs text-slate-500 block mt-1">
                  Scheduled for <strong className="font-mono text-purple-700 dark:text-purple-300">{selectedEvent.date}</strong>
                </span>
              </div>

              <div>
                <span className="text-slate-400 block text-[11px] uppercase font-semibold mb-1">Campaign</span>
                <strong className="text-slate-900 dark:text-white block">{selectedEvent.campaignName}</strong>
              </div>

              {selectedEvent.type === "deliverable_due" && selectedEvent.details && (
                <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2.5">
                    <HumanAvatar src={selectedEvent.details.influencerAvatar} name={selectedEvent.details.influencer} size={36} rounded="50%" />
                    <div>
                      <strong className="block text-slate-900 dark:text-white">{selectedEvent.details.influencer}</strong>
                      <span className="text-[11px] text-slate-400 font-mono">{selectedEvent.details.influencerUsername || "@creator"}</span>
                    </div>
                  </div>

                  <div>
                    <span className="text-slate-400 block text-[11px] uppercase font-semibold mb-1">Status</span>
                    <StatusBadge status={selectedEvent.details.status} />
                  </div>

                  {selectedEvent.details.requirements && (
                    <div>
                      <span className="text-slate-400 block text-[11px] uppercase font-semibold mb-1">Creative Brief Instructions</span>
                      <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-[11px] bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-100 dark:border-slate-700">
                        {selectedEvent.details.requirements}
                      </p>
                    </div>
                  )}

                  <Link
                    to="/brand/deliverables"
                    className="btn-primary !text-xs !py-2 w-full flex items-center justify-center gap-1.5"
                  >
                    Open Deliverable Tracker <ArrowRight size={13} />
                  </Link>
                </div>
              )}

              {selectedEvent.type !== "deliverable_due" && (
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Category:</span>
                    <strong className="text-slate-800 dark:text-slate-200">{selectedEvent.details.category}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Budget:</span>
                    <strong className="text-slate-800 dark:text-slate-200 font-mono">₹{Number(selectedEvent.details.budget).toLocaleString("en-IN")}</strong>
                  </div>
                  <Link
                    to={`/brand/campaigns/${selectedEvent.details.id}`}
                    className="btn-primary !text-xs !py-2 w-full flex items-center justify-center gap-1.5 mt-3"
                  >
                    Manage Campaign <ArrowRight size={13} />
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <div className="py-8 text-center text-slate-400 text-xs">
              <CalendarIcon size={32} className="mx-auto mb-2 opacity-40 text-purple-600" />
              <p>Click any milestone on the timeline to inspect its creator assignments, brief requirements, and progress.</p>
            </div>
          )}
        </section>
      </div>
    </WorkspaceLayout>
  );
}
