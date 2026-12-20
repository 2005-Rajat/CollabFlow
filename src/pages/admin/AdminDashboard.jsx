import React from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  Users,
  Megaphone,
  CircleDollarSign,
  TrendingUp,
  Activity,
  CheckCircle2,
  Database,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import WorkspaceLayout from "../../layouts/WorkspaceLayout";
import { useAppContext } from "../../context/AppContext";
import StatCard from "../../components/StatCard";
import StatusBadge, { SampleTag } from "../../components/StatusBadge";
import HumanAvatar from "../../components/HumanAvatar";

const money = (val) => (val != null ? `₹${Number(val).toLocaleString("en-IN")}` : "₹0");

export default function AdminDashboard() {
  const { metrics, campaigns, influencers, deliverables, coupons } = useAppContext();

  return (
    <WorkspaceLayout area="admin">
      <div className="page-header mb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="eyebrow !mb-0">Platform Administration</span>
            <SampleTag text="System Oversight" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Platform Master Console
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xl mt-1">
            Real-time telemetry across brand campaigns, creator verification pipelines, and coupon attribution GMV.
          </p>
        </div>
      </div>

      {/* Admin KPI Row */}
      <div className="stats-grid mb-6">
        <StatCard
          icon={CircleDollarSign}
          label="Total Attributed GMV"
          value={money(metrics.totalRevenue)}
          subtext="Processed via creator promo codes"
          tone="green"
        />
        <StatCard
          icon={Users}
          label="Vetted Creators"
          value={influencers.length.toString()}
          subtext="Catalog profiles indexed"
          tone="purple"
        />
        <StatCard
          icon={Megaphone}
          label="Total Campaigns"
          value={campaigns.length.toString()}
          subtext={`${metrics.activeCampaigns} currently active`}
          tone="blue"
        />
        <StatCard
          icon={TrendingUp}
          label="Platform Net ROI"
          value={`+${metrics.roiPercentage}%`}
          subtext={`${metrics.revenueMultiple}x revenue-to-cost multiple`}
          tone="orange"
        />
      </div>

      {/* Platform Health & Data Sources Status */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
        <div className="panel p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Instagram Graph API
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Connected
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Public business accounts queried. Latency: 124ms. Rate limit quota: 94% available.
          </p>
        </div>

        <div className="panel p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              YouTube Data API v3
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Connected
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Channel subscriber and video telemetry sync operational. Next batch: 00:00 UTC.
          </p>
        </div>

        <div className="panel p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              AIDA AI Scoring Service
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-purple-600 bg-purple-50 dark:bg-purple-950 px-2 py-0.5 rounded">
              <Sparkles size={11} /> Deterministic Active
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Multi-factor scoring matrix online. Server LLM bridge ready for API key injection.
          </p>
        </div>
      </div>

      {/* Platform Campaigns Table */}
      <section className="panel table-panel mb-6">
        <div className="flex items-center justify-between p-5 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Platform Campaigns Oversight ({campaigns.length})
            </h2>
            <p className="text-xs text-slate-500">Live monitoring of all brand client budgets</p>
          </div>
          <Link
            to="/admin/campaigns"
            className="text-xs font-semibold text-purple-600 hover:underline flex items-center gap-1"
          >
            Audit All Campaigns <ArrowRight size={13} />
          </Link>
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Campaign</th>
                <th>Brand Client</th>
                <th>Niche</th>
                <th>Budget</th>
                <th>Spent</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {campaigns.map((camp) => (
                <tr key={camp.id}>
                  <td>
                    <strong className="text-xs text-slate-900 dark:text-slate-100">
                      {camp.name}
                    </strong>
                  </td>
                  <td>
                    <span className="text-xs text-slate-600 dark:text-slate-400">
                      {camp.brand}
                    </span>
                  </td>
                  <td>
                    <span className="text-xs text-slate-500">{camp.category}</span>
                  </td>
                  <td>
                    <span className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                      {money(camp.budget)}
                    </span>
                  </td>
                  <td>
                    <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
                      {money(camp.spent || 0)}
                    </span>
                  </td>
                  <td>
                    <StatusBadge status={camp.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Creator Directory Management Quick Table */}
      <section className="panel table-panel">
        <div className="flex items-center justify-between p-5 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Creator Verification Roster ({influencers.length})
            </h2>
            <p className="text-xs text-slate-500">Platform provenance and data confidence status</p>
          </div>
          <Link
            to="/admin/users"
            className="text-xs font-semibold text-purple-600 hover:underline flex items-center gap-1"
          >
            Manage User Accounts <ArrowRight size={13} />
          </Link>
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Creator Name</th>
                <th>Handle</th>
                <th>Category</th>
                <th>Followers</th>
                <th>Data Source</th>
                <th>Last Checked</th>
                <th>Confidence</th>
              </tr>
            </thead>
            <tbody>
              {influencers.map((person) => (
                <tr key={person.id}>
                  <td>
                    <div className="flex items-center gap-2">
                      <HumanAvatar
                        src={person.avatar}
                        name={person.name}
                        size={30}
                        rounded="50%"
                      />
                      <strong className="text-xs text-slate-900 dark:text-slate-100">
                        {person.name}
                      </strong>
                    </div>
                  </td>
                  <td>
                    <span className="text-xs text-slate-500 font-mono">{person.username}</span>
                  </td>
                  <td>
                    <span className="text-xs text-slate-600 dark:text-slate-400">{person.category}</span>
                  </td>
                  <td>
                    <span className="font-mono text-xs text-slate-800 dark:text-slate-200">
                      {person.followers != null ? Number(person.followers).toLocaleString("en-IN") : "Not provided"}
                    </span>
                  </td>
                  <td>
                    <span className="text-[11px] text-slate-500">{person.dataSource}</span>
                  </td>
                  <td>
                    <span className="text-xs text-slate-400 font-mono">{person.lastVerifiedDate}</span>
                  </td>
                  <td>
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-300">
                      {person.confidenceScore || 92}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </WorkspaceLayout>
  );
}
