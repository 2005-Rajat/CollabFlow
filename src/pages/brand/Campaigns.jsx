import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search, Sparkles, Megaphone, Users, Calendar, ArrowRight } from "lucide-react";
import WorkspaceLayout from "../../layouts/WorkspaceLayout";
import { useAppContext } from "../../context/AppContext";
import StatusBadge, { SampleTag } from "../../components/StatusBadge";
import EmptyState from "../../components/EmptyState";

const money = (val) => `₹${Number(val).toLocaleString("en-IN")}`;

export default function CampaignsPage() {
  const { campaigns } = useAppContext();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filtered = campaigns.filter((item) => {
    const matchesQuery =
      item.name.toLowerCase().includes(query.toLowerCase()) ||
      item.category.toLowerCase().includes(query.toLowerCase());
    const matchesStatus = statusFilter === "All" || item.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  return (
    <WorkspaceLayout area="brand">
      {/* Header */}
      <div className="page-header mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="eyebrow !mb-0">Campaign Portfolio</span>
              <SampleTag text="Live Tracking" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Campaigns
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xl mt-1">
              Plan budgets, set creator briefs, track deliverable progress, and measure attributed sales.
            </p>
          </div>

          <Link to="/brand/campaigns/create" className="btn-primary flex items-center gap-2 self-start sm:self-auto">
            <Plus size={16} />
            <span>Create Campaign</span>
          </Link>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="filter-bar mb-6">
        <div className="field-search flex-1 max-w-md">
          <Search size={16} className="text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search campaigns by title or category..."
            className="text-xs"
          />
        </div>

        {["All", "Active", "Completed", "Draft"].map((status) => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`filter-button ${statusFilter === status ? "selected" : ""}`}
          >
            {status === "All" ? "All status" : status}
          </button>
        ))}
      </div>

      {/* Grid or Empty State */}
      {filtered.length === 0 ? (
        <EmptyState
          image="/images/empty-states/empty-campaigns.svg"
          title="No campaigns found"
          description={`No campaigns match your search query or "${statusFilter}" filter.`}
          actionLabel="Create new campaign"
          onAction={() => setStatusFilter("All")}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => {
            const spentPercent = item.budget > 0 ? Math.min(100, Math.round(((item.spent || 0) / item.budget) * 100)) : 0;
            return (
              <div
                key={item.id}
                className="panel p-5 hover:border-purple-300 dark:hover:border-purple-800 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                      {item.category}
                    </span>
                    <StatusBadge status={item.status} />
                  </div>

                  <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
                    {item.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-4">
                    {item.description}
                  </p>

                  {/* Budget & Spend Progress */}
                  <div className="space-y-1.5 mb-4">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500">Allocated Budget</span>
                      <strong className="font-mono text-slate-900 dark:text-slate-100">
                        {money(item.budget)}
                      </strong>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-purple-600 rounded-full transition-all"
                        style={{ width: `${spentPercent}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-400">
                      <span>Spent: {money(item.spent || 0)}</span>
                      <span>{spentPercent}% utilized</span>
                    </div>
                  </div>

                  {/* Creator & Timeline Info */}
                  <div className="grid grid-cols-2 gap-2 text-xs py-2 px-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 mb-4">
                    <div>
                      <span className="text-[10px] text-slate-400 block">Creators</span>
                      <strong className="text-slate-700 dark:text-slate-200">
                        {item.influencersCount || 0} active
                      </strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Deliverables</span>
                      <strong className="text-slate-700 dark:text-slate-200">
                        {item.deliverablesCompleted || 0} / {item.deliverablesTotal || 0} done
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400 flex items-center gap-1">
                    <Calendar size={12} /> {item.startDate}
                  </span>
                  <Link
                    to={`/brand/campaigns/${item.id}`}
                    className="text-xs font-semibold text-purple-600 hover:text-purple-700 flex items-center gap-1"
                  >
                    Manage <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </WorkspaceLayout>
  );
}
