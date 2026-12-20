import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  Eye,
  Megaphone,
  Plus,
  Send,
  Sparkles,
  TrendingUp,
  UserPlus,
  Users,
  CheckCircle2,
  XCircle,
  Tag,
  MessageSquare,
  ArrowRight,
  Layers,
  Calendar,
  BarChart2,
  PieChart as PieIcon,
  AlertCircle,
  Bookmark,
  ShieldCheck,
  Check,
  ExternalLink,
} from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  BarChart,
  Bar,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Cell,
} from "recharts";
import WorkspaceLayout from "../../layouts/WorkspaceLayout";
import { useAuth } from "../../context/AuthContext";
import { useAppContext } from "../../context/AppContext";
import StatCard from "../../components/StatCard";
import StatusBadge, { SampleTag } from "../../components/StatusBadge";
import HumanAvatar from "../../components/HumanAvatar";
import Toast from "../../components/Toast";
import EmptyState from "../../components/EmptyState";

const money = (val) => (val != null ? `₹${Number(val).toLocaleString("en-IN")}` : "₹0");

function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function BrandDashboard() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const {
    campaigns,
    influencers,
    deliverables,
    coupons,
    collaborationRequests,
    shortlist,
    metrics,
    approveDeliverable,
    requestDeliverableRevision,
    sendCollaborationRequest,
  } = useAppContext();

  const [toastInfo, setToastInfo] = useState({ show: false, title: "", message: "" });
  const [chartMetric, setChartMetric] = useState("revenue"); // "revenue" | "budget"

  // Quick Invite Modal state
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [selectedCreatorId, setSelectedCreatorId] = useState(influencers[0]?.id || 1);
  const [selectedCampaignId, setSelectedCampaignId] = useState(campaigns[0]?.id || 1);
  const [inviteFee, setInviteFee] = useState(50000);
  const [inviteDeliverableType, setInviteDeliverableType] = useState("Instagram Reel");
  const [inviteNote, setInviteNote] = useState("We'd love to partner with you for our upcoming brand campaign.");

  const greeting = getTimeGreeting();
  const userName = currentUser?.name?.split(" ")[0] || "Rajat";

  // Deliverables needing attention
  const pendingDeliverablesList = deliverables.filter(
    (d) => d.status === "Pending Review" || d.status === "Submitted"
  );

  // Pending collaboration proposals
  const pendingCollabs = collaborationRequests.filter(
    (r) => r.status === "Pending" || r.status === "invited"
  );

  // Upcoming deadlines (next 14 days)
  const upcomingDeadlines = [...deliverables]
    .filter((d) => d.dueDate && d.status !== "Approved" && d.status !== "Rejected")
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 4);

  // Total budget & spent
  const totalBudget = campaigns.reduce((acc, c) => acc + (Number(c.budget) || 0), 0);
  const totalSpent = campaigns.reduce((acc, c) => acc + (Number(c.spent) || 0), 0);
  const budgetUtilization = totalBudget > 0 ? Math.min(100, Math.round((totalSpent / totalBudget) * 100)) : 0;

  const handleApprove = (id, influencerName) => {
    approveDeliverable(id, "Content approved directly from Brand Dashboard.");
    setToastInfo({
      show: true,
      title: "Deliverable approved! 🎉",
      message: `${influencerName}'s content was approved. Payout queue updated.`,
    });
  };

  const handleRevise = (id, influencerName) => {
    requestDeliverableRevision(id, "Please review brand guidelines and resubmit.");
    setToastInfo({
      show: true,
      title: "Revision requested",
      message: `Feedback note sent to ${influencerName}.`,
    });
  };

  const handleQuickInvite = (e) => {
    e.preventDefault();
    const creator = influencers.find((i) => i.id === Number(selectedCreatorId));
    sendCollaborationRequest({
      campaignId: selectedCampaignId,
      influencerId: Number(selectedCreatorId),
      proposedFee: Number(inviteFee),
      deliverableType: inviteDeliverableType,
      message: inviteNote,
    });
    setInviteModalOpen(false);
    setToastInfo({
      show: true,
      title: "Collaboration Invite Dispatched! ✉️",
      message: `Proposal for ${money(inviteFee)} sent to ${creator?.name || "Creator"}.`,
    });
  };

  // Monthly revenue trend
  const revenueChartData = [
    { month: "May", revenue: 45000, orders: 38 },
    { month: "Jun", revenue: 85000, orders: 72 },
    { month: "Jul", revenue: 160000, orders: 135 },
    { month: "Aug", revenue: 290000, orders: 240 },
    { month: "Sep", revenue: 420000, orders: 350 },
    { month: "Oct", revenue: metrics.totalRevenue || 549600, orders: metrics.totalOrders || 458 },
  ];

  // Campaign Budget Comparison
  const campaignBudgetData = campaigns.map((c) => ({
    name: c.name.length > 18 ? c.name.slice(0, 16) + "…" : c.name,
    budget: Number(c.budget) || 0,
    spent: Number(c.spent) || 0,
  }));

  const BAR_COLORS = ["#8b5cf6", "#6366f1", "#ec4899", "#14b8a6", "#f59e0b"];

  return (
    <WorkspaceLayout area="brand">
      <Toast
        show={toastInfo.show}
        title={toastInfo.title}
        message={toastInfo.message}
        onClose={() => setToastInfo({ show: false, title: "", message: "" })}
      />

      {/* Header */}
      <div className="page-header mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="eyebrow !mb-0">Brand Workspace</span>
              <span className="text-[11px] font-semibold text-purple-700 bg-purple-50 dark:bg-purple-950/60 dark:text-purple-300 px-2.5 py-0.5 rounded-full border border-purple-200 dark:border-purple-800 flex items-center gap-1">
                <ShieldCheck size={13} className="text-purple-600" /> Executive Command Centre
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {greeting}, {userName}.
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              {pendingDeliverablesList.length > 0
                ? `You have ${pendingDeliverablesList.length} deliverable${
                    pendingDeliverablesList.length > 1 ? "s" : ""
                  } awaiting review today, and ${pendingCollabs.length} pending creator proposals.`
                : "All creator deliverables are signed off. Campaigns are performing steadily!"}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setInviteModalOpen(true)}
              className="btn-secondary flex items-center gap-1.5 !text-xs !py-2.5 !px-3.5"
            >
              <UserPlus size={15} className="text-purple-600" />
              <span>Invite Creator</span>
            </button>
            <Link
              to="/brand/ai-assistant"
              className="btn-secondary flex items-center gap-1.5 !text-xs !py-2.5 !px-3.5"
            >
              <Sparkles size={14} className="text-purple-600" />
              <span>AI Strategist</span>
            </Link>
            <Link
              to="/brand/campaigns/create"
              className="btn-primary flex items-center gap-1.5 !text-xs !py-2.5 !px-4"
            >
              <Plus size={16} />
              <span>Create Campaign</span>
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Stats Row - Clickable cards per requirement */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          icon={Megaphone}
          label="Active Campaigns"
          value={metrics.activeCampaigns.toString()}
          subtext={`of ${metrics.totalCampaigns} total campaigns · Click to view`}
          tone="purple"
          to="/brand/campaigns"
        />
        <StatCard
          icon={Users}
          label="Catalog Creators"
          value={influencers.length.toString()}
          subtext={`${shortlist?.length || 0} in shortlist · Click to explore`}
          tone="blue"
          to="/brand/influencers"
        />
        <StatCard
          icon={Clock3}
          label="Needs Review"
          value={pendingDeliverablesList.length.toString()}
          subtext={`${pendingCollabs.length} pending invites · Click to review`}
          tone="orange"
          to="/brand/deliverables"
        />
        <StatCard
          icon={CircleDollarSign}
          label="Attributed GMV"
          value={`₹${(metrics.totalRevenue / 100000).toFixed(2)}L`}
          subtext={`${metrics.totalOrders} coupon orders · View reports`}
          tone="green"
          to="/brand/coupons"
        />
      </div>

      {/* Budget Utilisation Banner */}
      <div className="panel p-4 mb-6 flex flex-col md:flex-row items-center justify-between gap-4 bg-gradient-to-r from-purple-50/50 via-white to-slate-50 dark:from-purple-950/20 dark:via-slate-900 dark:to-slate-900 border border-purple-100 dark:border-purple-900/40">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-300 flex items-center justify-center font-bold">
            %
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Budget Utilisation: {budgetUtilization}% ({money(totalSpent)} of {money(totalBudget)})
            </h3>
            <p className="text-[11px] text-slate-500">
              Allocated across {campaigns.length} campaigns. Remaining available budget: {money(totalBudget - totalSpent)}.
            </p>
          </div>
        </div>
        <div className="w-full md:w-64">
          <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-purple-600 to-indigo-600 rounded-full transition-all duration-500"
              style={{ width: `${budgetUtilization}%` }}
            />
          </div>
        </div>
      </div>

      {/* Performance Charts & Quick Operations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Chart Panel (2 Cols) */}
        <section className="panel p-5 lg:col-span-2 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 mb-2 border-b border-slate-100 dark:border-slate-800 flex-wrap gap-2">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  {chartMetric === "revenue" ? "Attributed Revenue Over Time" : "Campaign Budget vs Spending"}
                </h2>
              </div>
              <p className="text-xs text-slate-500">
                {chartMetric === "revenue"
                  ? "Monthly coupon revenue attribution (May – Present)"
                  : "Comparison of allocated budget versus current creator spend"}
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs">
              <button
                type="button"
                onClick={() => setChartMetric("revenue")}
                className={`px-2.5 py-1 rounded-md transition-all ${
                  chartMetric === "revenue"
                    ? "bg-white dark:bg-slate-700 font-semibold text-purple-700 dark:text-purple-300 shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Revenue
              </button>
              <button
                type="button"
                onClick={() => setChartMetric("budget")}
                className={`px-2.5 py-1 rounded-md transition-all ${
                  chartMetric === "budget"
                    ? "bg-white dark:bg-slate-700 font-semibold text-purple-700 dark:text-purple-300 shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Budgets
              </button>
            </div>
          </div>

          <div className="h-[240px] w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              {chartMetric === "revenue" ? (
                <LineChart data={revenueChartData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f6" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#8a94a6" }} />
                  <YAxis
                    width={48}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: "#8a94a6" }}
                    tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}K` : v)}
                  />
                  <Tooltip
                    formatter={(val) => [`₹${Math.round(Number(val) / 1000)}K`, "Tracked Revenue"]}
                    contentStyle={{
                      background: "rgba(17, 21, 43, 0.95)",
                      border: "none",
                      borderRadius: "8px",
                      color: "#fff",
                      fontSize: "12px",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="#8b5cf6"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: "#8b5cf6", strokeWidth: 2, stroke: "#fff" }}
                    activeDot={{ r: 6, fill: "#c084fc" }}
                  />
                </LineChart>
              ) : (
                <BarChart data={campaignBudgetData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f6" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#8a94a6" }} />
                  <YAxis
                    width={55}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: "#8a94a6" }}
                    tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}K` : v)}
                  />
                  <Tooltip
                    formatter={(val) => [money(val), "Amount"]}
                    contentStyle={{
                      background: "rgba(17, 21, 43, 0.95)",
                      border: "none",
                      borderRadius: "8px",
                      color: "#fff",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="budget" name="Allocated Budget" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="spent" name="Committed Spend" fill="#c084fc" radius={[4, 4, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
            <span>Verified attribution telemetry</span>
            <Link to="/brand/analytics" className="text-purple-600 hover:underline flex items-center gap-1 font-semibold">
              Full Analytics Report <ArrowUpRight size={13} />
            </Link>
          </div>
        </section>

        {/* Quick Operations & Saved Shortcuts (1 Col) */}
        <section className="panel p-5 flex flex-col justify-between">
          <div>
            <div className="pb-3 mb-3 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                Quick Actions
              </h2>
              <p className="text-xs text-slate-500">High-priority campaign shortcuts</p>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => setInviteModalOpen(true)}
                className="w-full quick-action-button flex items-center justify-between p-3 rounded-xl border border-purple-200 dark:border-purple-900/60 bg-purple-50/50 dark:bg-purple-950/20 hover:bg-purple-100/60 transition-all text-xs text-left"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-purple-600 text-white flex items-center justify-center font-bold">
                    <UserPlus size={16} />
                  </div>
                  <div>
                    <strong className="block text-slate-900 dark:text-white font-semibold">
                      Invite Creator
                    </strong>
                    <span className="text-[11px] text-slate-500">
                      Dispatch instant campaign proposal
                    </span>
                  </div>
                </div>
                <ChevronRight size={15} className="text-purple-600" />
              </button>

              <Link
                to="/brand/influencers"
                className="quick-action-button flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-slate-300 transition-all text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-600 flex items-center justify-center font-bold">
                    <Users size={16} />
                  </div>
                  <div>
                    <strong className="block text-slate-900 dark:text-white font-semibold">
                      Discover Famous Creators
                    </strong>
                    <span className="text-[11px] text-slate-500">
                      Filter by 14+ niches & platform metrics
                    </span>
                  </div>
                </div>
                <ChevronRight size={15} className="text-slate-400" />
              </Link>

              <Link
                to="/brand/deliverables"
                className="quick-action-button flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-slate-300 transition-all text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950 text-amber-600 flex items-center justify-center font-bold">
                    <Clock3 size={16} />
                  </div>
                  <div>
                    <strong className="block text-slate-900 dark:text-white font-semibold">
                      Review Deliverables ({pendingDeliverablesList.length})
                    </strong>
                    <span className="text-[11px] text-slate-500">
                      Sign off drafts or request revisions
                    </span>
                  </div>
                </div>
                <ChevronRight size={15} className="text-slate-400" />
              </Link>

              <Link
                to="/brand/requests"
                className="quick-action-button flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-slate-300 transition-all text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center font-bold">
                    <Send size={16} />
                  </div>
                  <div>
                    <strong className="block text-slate-900 dark:text-white font-semibold">
                      Collaboration Proposals ({pendingCollabs.length})
                    </strong>
                    <span className="text-[11px] text-slate-500">
                      Track creator replies & terms
                    </span>
                  </div>
                </div>
                <ChevronRight size={15} className="text-slate-400" />
              </Link>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
            <span>Shortlisted: {shortlist?.length || 0} creators</span>
            <Link to="/brand/influencers?shortlisted=true" className="text-purple-600 hover:underline font-semibold">
              View Shortlist →
            </Link>
          </div>
        </section>
      </div>

      {/* Deliverables Requiring Action Table */}
      <section className="panel table-panel mb-6">
        <div className="flex items-center justify-between p-5 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Deliverables Requiring Action ({pendingDeliverablesList.length})
            </h2>
            <p className="text-xs text-slate-500">
              Creator drafts submitted and awaiting your signoff
            </p>
          </div>
          <Link
            to="/brand/deliverables"
            className="text-xs font-semibold text-purple-600 hover:underline flex items-center gap-1"
          >
            Open All Deliverables <ArrowRight size={13} />
          </Link>
        </div>

        {pendingDeliverablesList.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            No drafts are currently pending review. All submissions are up to date!
          </div>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Creator</th>
                  <th>Campaign</th>
                  <th>Deliverable Title</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pendingDeliverablesList.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="flex items-center gap-2.5">
                        <HumanAvatar
                          src={item.influencerAvatar}
                          name={item.influencer}
                          size={34}
                          rounded="50%"
                        />
                        <div>
                          <strong className="block text-slate-900 dark:text-slate-100 text-xs">
                            {item.influencer}
                          </strong>
                          <small className="text-[10px] text-slate-400 font-mono">
                            {item.influencerUsername || "@creator"}
                          </small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
                        {item.campaign}
                      </span>
                    </td>
                    <td>
                      <span className="text-xs text-slate-700 dark:text-slate-300">
                        {item.title}
                      </span>
                    </td>
                    <td>
                      <span className="text-xs text-slate-500 font-mono">{item.dueDate}</span>
                    </td>
                    <td>
                      <StatusBadge status={item.status} />
                    </td>
                    <td>
                      <div className="flex items-center gap-1.5">
                        <button
                          className="table-action !text-xs !py-1 !px-2.5"
                          onClick={() => handleApprove(item.id, item.influencer)}
                        >
                          <CheckCircle2 size={13} /> Approve
                        </button>
                        <button
                          className="table-action subtle !text-xs !py-1 !px-2.5"
                          onClick={() => handleRevise(item.id, item.influencer)}
                        >
                          <XCircle size={13} /> Revise
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Upcoming Deadlines & Active Campaigns Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Upcoming Deadlines (1 Col) */}
        <section className="panel p-5">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                <Calendar size={14} className="text-purple-600" /> Upcoming Deadlines
              </h2>
              <p className="text-xs text-slate-500">Deliverable milestones</p>
            </div>
            <Link to="/brand/deliverables" className="text-xs text-purple-600 font-semibold hover:underline">
              View all
            </Link>
          </div>

          {upcomingDeadlines.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center">No upcoming deadlines scheduled.</p>
          ) : (
            <div className="space-y-3">
              {upcomingDeadlines.map((item) => (
                <div key={item.id} className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-xs flex items-center justify-between">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <HumanAvatar src={item.influencerAvatar} name={item.influencer} size={28} rounded="50%" />
                    <div className="min-w-0">
                      <strong className="block text-slate-900 dark:text-white truncate font-medium">
                        {item.title}
                      </strong>
                      <span className="text-[11px] text-slate-400 truncate block">
                        {item.influencer} · {item.campaign}
                      </span>
                    </div>
                  </div>
                  <span className="font-mono text-[11px] text-purple-600 dark:text-purple-400 font-semibold whitespace-nowrap ml-2">
                    {item.dueDate}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Active Campaigns Overview (2 Cols) */}
        <section className="panel p-5 lg:col-span-2">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Active Campaigns Overview ({campaigns.length})
              </h2>
              <p className="text-xs text-slate-500">Budget allocation and creator participation</p>
            </div>
            <Link to="/brand/campaigns" className="text-xs font-semibold text-purple-600 hover:underline">
              View all campaigns →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {campaigns.slice(0, 6).map((camp) => (
              <div
                key={camp.id}
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-1 mb-2">
                    <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400 uppercase">
                      {camp.category}
                    </span>
                    <StatusBadge status={camp.status} />
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-xs mb-1 truncate">
                    {camp.name}
                  </h4>
                  <div className="text-[11px] text-slate-500 mb-2">
                    Budget: <strong className="font-mono text-slate-800 dark:text-slate-200">{money(camp.budget)}</strong>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-[11px] text-slate-400">
                  <span>{camp.influencersCount || 0} creators</span>
                  <Link
                    to={`/brand/campaigns/${camp.id}`}
                    className="text-purple-600 hover:underline font-semibold"
                  >
                    Manage
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Quick Invite Modal */}
      {inviteModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-panel max-w-lg p-6">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-950 text-purple-600 flex items-center justify-center font-bold">
                  <UserPlus size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Invite Creator to Campaign
                  </h3>
                  <p className="text-xs text-slate-400">Dispatch collaboration terms directly</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInviteModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleQuickInvite} className="space-y-4 text-xs">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Choose Creator
                </label>
                <select
                  value={selectedCreatorId}
                  onChange={(e) => {
                    const id = Number(e.target.value);
                    setSelectedCreatorId(id);
                    const c = influencers.find((i) => i.id === id);
                    if (c?.price) setInviteFee(c.price);
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                >
                  {influencers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.username}) · {c.category} · {money(c.price)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Select Campaign
                </label>
                <select
                  value={selectedCampaignId}
                  onChange={(e) => setSelectedCampaignId(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                >
                  {campaigns.map((camp) => (
                    <option key={camp.id} value={camp.id}>
                      {camp.name} ({camp.category}) — Budget: {money(camp.budget)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Offered Fee (₹)
                  </label>
                  <input
                    type="number"
                    value={inviteFee}
                    onChange={(e) => setInviteFee(e.target.value)}
                    min={1000}
                    step={1000}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Deliverable Format
                  </label>
                  <select
                    value={inviteDeliverableType}
                    onChange={(e) => setInviteDeliverableType(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                  >
                    <option value="Instagram Reel">Instagram Reel</option>
                    <option value="Instagram Story">Instagram Story (4x)</option>
                    <option value="YouTube Dedicated Video">YouTube Dedicated Video</option>
                    <option value="YouTube Shorts">YouTube Shorts</option>
                    <option value="TikTok Post">TikTok Post</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Proposal Message
                </label>
                <textarea
                  value={inviteNote}
                  onChange={(e) => setInviteNote(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                  placeholder="Outline key deliverables, expectations and timeline..."
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setInviteModalOpen(false)}
                  className="btn-secondary !text-xs !py-2 !px-3"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary !text-xs !py-2 !px-4 flex items-center gap-1.5"
                >
                  <Send size={14} /> Send Proposal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </WorkspaceLayout>
  );
}
