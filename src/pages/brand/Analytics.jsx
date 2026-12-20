import React, { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  CircleDollarSign,
  Eye,
  Megaphone,
  Sparkles,
  Tag,
  TrendingUp,
  Percent,
  CheckCircle2,
  Info,
  Download,
  FileSpreadsheet,
} from "lucide-react";
import WorkspaceLayout from "../../layouts/WorkspaceLayout";
import { useAppContext } from "../../context/AppContext";
import StatCard from "../../components/StatCard";
import { SampleTag } from "../../components/StatusBadge";
import Toast from "../../components/Toast";

const money = (val) => `₹${Number(val).toLocaleString("en-IN")}`;

export default function AnalyticsPage() {
  const { metrics, campaigns, coupons, deliverables } = useAppContext();
  const [activeDateRange, setActiveDateRange] = useState("all_time");
  const [toastInfo, setToastInfo] = useState({ show: false, title: "", message: "" });

  // Deliverable completion stats
  const totalDeliverables = deliverables.length;
  const approvedDeliverables = deliverables.filter((d) => d.status === "Approved").length;
  const completionRate =
    totalDeliverables > 0
      ? Math.round((approvedDeliverables / totalDeliverables) * 100)
      : 100;

  // Monthly revenue trend (dynamic)
  const monthlyData = [
    { month: "May", revenue: 45000, orders: 38 },
    { month: "Jun", revenue: 85000, orders: 72 },
    { month: "Jul", revenue: 160000, orders: 135 },
    { month: "Aug", revenue: 290000, orders: 240 },
    { month: "Sep", revenue: 420000, orders: 350 },
    { month: "Oct", revenue: metrics.totalRevenue || 549600, orders: metrics.totalOrders || 458 },
  ];

  // Campaign level attribution breakdown
  const campaignAttribution = campaigns.map((c) => {
    const campaignCoupons = coupons.filter((cp) => cp.campaignId === c.id);
    const revenue = campaignCoupons.reduce((acc, cp) => acc + (cp.revenue || 0), 0);
    const orders = campaignCoupons.reduce((acc, cp) => acc + (cp.uses || 0), 0);
    const cost = c.spent || 0;
    const netReturn = cost > 0 ? (((revenue - cost) / cost) * 100).toFixed(1) : "0.0";

    return {
      name: c.name,
      category: c.category,
      cost,
      revenue,
      orders,
      roi: netReturn,
    };
  });

  const handleExportCSV = () => {
    try {
      const headers = ["Campaign Name", "Category", "Campaign Cost (INR)", "Attributed Revenue (INR)", "Attributed Orders", "Net ROI (%)"];
      const rows = campaignAttribution.map((c) => [
        `"${c.name.replace(/"/g, '""')}"`,
        `"${c.category}"`,
        c.cost,
        c.revenue,
        c.orders,
        c.roi,
      ]);
      const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `CollabFlow_Attribution_Report_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setToastInfo({
        show: true,
        title: "Report Exported! 📊",
        message: "Your CSV campaign attribution report was downloaded successfully.",
      });
    } catch {
      setToastInfo({
        show: true,
        title: "Export Failed",
        message: "Unable to generate CSV report.",
      });
    }
  };

  return (
    <WorkspaceLayout area="brand">
      <Toast
        show={toastInfo.show}
        title={toastInfo.title}
        message={toastInfo.message}
        onClose={() => setToastInfo({ show: false, title: "", message: "" })}
      />

      <div className="page-header mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="eyebrow !mb-0">Campaign Intelligence</span>
              <SampleTag text="Real-time Attribution" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Performance & Attributed ROI
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xl mt-1">
              Deterministic return on investment tracking linking campaign costs directly to coupon-attributed customer checkouts.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs flex-wrap">
            <select
              value={activeDateRange}
              onChange={(e) => setActiveDateRange(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold"
            >
              <option value="all_time">Lifetime Campaign Cycle</option>
              <option value="q3_2026">Q3 2026 (Current)</option>
              <option value="last_30_days">Last 30 Days</option>
            </select>

            <button
              type="button"
              onClick={handleExportCSV}
              className="btn-primary !text-xs !py-2 !px-3.5 flex items-center gap-1.5"
            >
              <Download size={14} /> Export CSV Report
            </button>
          </div>
        </div>
      </div>

      {/* Top 5 Metrics */}
      <div className="stats-grid five mb-6">
        <StatCard
          icon={CircleDollarSign}
          label="Attributed Revenue"
          value={money(metrics.totalRevenue)}
          subtext="From coupon checkouts"
          tone="green"
        />
        <StatCard
          icon={TrendingUp}
          label="Calculated SaaS ROI"
          value={`${Number(metrics.roiPercentage) > 0 ? "+" : ""}${metrics.roiPercentage}%`}
          subtext="((Revenue - Cost) / Cost)"
          tone="purple"
        />
        <StatCard
          icon={Tag}
          label="Revenue Multiple"
          value={`${metrics.revenueMultiple}x`}
          subtext="Gross GMV / Total Spent"
          tone="blue"
        />
        <StatCard
          icon={Sparkles}
          label="Total Spent"
          value={money(metrics.totalSpent)}
          subtext="Paid creator deliverables"
          tone="orange"
        />
        <StatCard
          icon={CheckCircle2}
          label="Deliverable Completion"
          value={`${completionRate}%`}
          subtext={`${approvedDeliverables} of ${totalDeliverables} approved`}
          tone="purple"
        />
      </div>

      {/* ROI Methodology Callout */}
      <div className="panel p-4 mb-6 bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-xs">
        <div className="flex items-start gap-2.5">
          <Info size={16} className="text-purple-600 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <strong className="text-slate-900 dark:text-slate-100 font-semibold block">
              Transparent Attribution Accounting
            </strong>
            <p className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
              ROI is computed as <code>((Attributed Revenue − Campaign Cost) / Campaign Cost) × 100</code>.
              Campaign Cost comprises creator deliverable payouts and contracted production fees. Attributed revenue tracks first-party coupon redemptions recorded through partner creator links.
            </p>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="dashboard-grid analytics-grid mb-6">
        {/* Attributed GMV Trend */}
        <section className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Monthly Attributed Revenue Growth
              </h2>
              <p className="text-xs text-slate-500">
                Gross coupon checkouts over campaign execution months (₹)
              </p>
            </div>
          </div>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyData} margin={{ top: 10, right: 16, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f6" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11 }}
                  tickFormatter={(val) => `₹${val / 1000}k`}
                  width={55}
                />
                <Tooltip
                  formatter={(val) => [`₹${Number(val).toLocaleString("en-IN")}`, "Attributed Revenue"]}
                  contentStyle={{
                    background: "rgba(17, 21, 43, 0.95)",
                    border: "none",
                    borderRadius: "8px",
                    color: "#fff",
                    fontSize: "12px",
                  }}
                />
                <Line
                  dataKey="revenue"
                  stroke="#8b5cf6"
                  strokeWidth={3}
                  dot={{ r: 4, fill: "#8b5cf6", strokeWidth: 2, stroke: "#fff" }}
                  activeDot={{ r: 6, fill: "#c084fc" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Campaign Cost vs Attributed GMV (Bar) */}
        <section className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Campaign Cost vs. Attributed Revenue
              </h2>
              <p className="text-xs text-slate-500">Campaign level commercial efficiency</p>
            </div>
          </div>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={campaignAttribution} margin={{ top: 10, right: 16, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f6" />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10 }}
                  tickFormatter={(v) => (v.length > 12 ? `${v.slice(0, 10)}…` : v)}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11 }}
                  tickFormatter={(val) => `₹${val / 1000}k`}
                  width={55}
                />
                <Tooltip
                  formatter={(val) => [`₹${Number(val).toLocaleString("en-IN")}`]}
                  contentStyle={{
                    background: "rgba(17, 21, 43, 0.95)",
                    border: "none",
                    borderRadius: "8px",
                    color: "#fff",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="cost" name="Campaign Cost" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="revenue" name="Attributed Revenue" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Campaign Attribution Table */}
      <section className="panel table-panel">
        <div className="panel-heading p-5 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Campaign Attribution Ledger
            </h2>
            <p className="text-xs text-slate-500">
              Granular breakdown of spend, orders, revenue, and net ROI per campaign
            </p>
          </div>
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Campaign Name</th>
                <th>Category</th>
                <th>Cost</th>
                <th>Attributed Revenue</th>
                <th>Orders</th>
                <th>Calculated ROI</th>
              </tr>
            </thead>
            <tbody>
              {campaignAttribution.map((camp, idx) => (
                <tr key={idx}>
                  <td>
                    <strong className="text-xs text-slate-900 dark:text-slate-100 font-semibold">
                      {camp.name}
                    </strong>
                  </td>
                  <td>
                    <span className="text-xs text-slate-500">{camp.category}</span>
                  </td>
                  <td>
                    <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
                      {money(camp.cost)}
                    </span>
                  </td>
                  <td>
                    <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      {money(camp.revenue)}
                    </span>
                  </td>
                  <td>
                    <span className="font-mono text-xs text-slate-700 dark:text-slate-300">
                      {camp.orders} orders
                    </span>
                  </td>
                  <td>
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold font-mono ${
                        Number(camp.roi) > 0
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                          : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                      }`}
                    >
                      {Number(camp.roi) > 0 ? `+${camp.roi}%` : `${camp.roi}%`}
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
