import React, { useState } from "react";
import {
  Megaphone,
  Search,
  Filter,
  CircleDollarSign,
  CheckCircle2,
  Calendar,
  Layers,
} from "lucide-react";
import WorkspaceLayout from "../../layouts/WorkspaceLayout";
import { useAppContext } from "../../context/AppContext";
import StatusBadge, { SampleTag } from "../../components/StatusBadge";

const money = (val) => `₹${Number(val).toLocaleString("en-IN")}`;

export default function AdminCampaigns() {
  const { campaigns } = useAppContext();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filtered = campaigns.filter((c) => {
    const matchesStatus = statusFilter === "all" || c.status.toLowerCase() === statusFilter.toLowerCase();
    const matchesQuery = `${c.name} ${c.brand} ${c.category}`.toLowerCase().includes(query.toLowerCase());
    return matchesStatus && matchesQuery;
  });

  return (
    <WorkspaceLayout area="admin">
      <div className="page-header mb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="eyebrow !mb-0">Platform Audit</span>
            <SampleTag text="Platform-wide Oversight" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            All Platform Campaigns
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xl mt-1">
            Global campaign audit, budget compliance, and deliverable throughput tracking across all brand clients.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="filter-bar mb-6">
        <div className="field-search flex-1 max-w-md">
          <Search size={16} className="text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search campaigns by brand or title..."
            className="text-xs"
          />
        </div>

        {["all", "active", "completed", "draft"].map((status) => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`filter-button ${statusFilter === status ? "selected" : ""}`}
          >
            {status.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="panel table-panel">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Campaign Name</th>
                <th>Brand Client</th>
                <th>Category</th>
                <th>Budget Allocation</th>
                <th>Current Spend</th>
                <th>Creator Count</th>
                <th>Timeline</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id}>
                  <td>
                    <strong className="text-xs text-slate-900 dark:text-slate-100">
                      {c.name}
                    </strong>
                  </td>
                  <td>
                    <span className="text-xs text-slate-700 dark:text-slate-300 font-medium">
                      {c.brand}
                    </span>
                  </td>
                  <td>
                    <span className="text-xs text-slate-500">{c.category}</span>
                  </td>
                  <td>
                    <span className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                      {money(c.budget)}
                    </span>
                  </td>
                  <td>
                    <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
                      {money(c.spent || 0)}
                    </span>
                  </td>
                  <td>
                    <span className="font-mono text-xs">{c.influencersCount || 0} creators</span>
                  </td>
                  <td>
                    <span className="text-xs text-slate-400 font-mono">
                      {c.startDate} → {c.endDate}
                    </span>
                  </td>
                  <td>
                    <StatusBadge status={c.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </WorkspaceLayout>
  );
}
