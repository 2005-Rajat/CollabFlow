import React, { useState } from "react";
import {
  Tag,
  TrendingUp,
  ShoppingCart,
  DollarSign,
  Copy,
  Check,
  Play,
  Sparkles,
  BarChart2,
  Percent,
} from "lucide-react";
import WorkspaceLayout from "../../layouts/WorkspaceLayout";
import { useAppContext } from "../../context/AppContext";
import StatCard from "../../components/StatCard";
import Toast from "../../components/Toast";
import { SampleTag } from "../../components/StatusBadge";

export default function CouponsPage() {
  const { coupons, simulateCouponOrder, metrics } = useAppContext();
  const [copiedCode, setCopiedCode] = useState(null);
  const [toastInfo, setToastInfo] = useState({ show: false, title: "", message: "" });
  const [testAmount, setTestAmount] = useState(1500);
  const [selectedCouponCode, setSelectedCouponCode] = useState(coupons[0]?.code || "AARAV10");

  const handleCopy = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
    setToastInfo({
      show: true,
      title: "Code Copied! 📋",
      message: `Promo code "${code}" copied to clipboard.`,
    });
  };

  const handleSimulateOrder = (e) => {
    e.preventDefault();
    simulateCouponOrder(selectedCouponCode, Number(testAmount));
    setToastInfo({
      show: true,
      title: "Attributed Sale Tracked! 🛍️",
      message: `Simulated ₹${Number(testAmount).toLocaleString("en-IN")} purchase attributed to ${selectedCouponCode}.`,
    });
  };

  const totalCouponRevenue = coupons.reduce((acc, c) => acc + (c.revenue || 0), 0);
  const totalCouponOrders = coupons.reduce((acc, c) => acc + (c.uses || 0), 0);
  const totalClicks = coupons.reduce((acc, c) => acc + (c.clicks || 0), 0);
  const avgConversionRate = totalClicks > 0 ? ((totalCouponOrders / totalClicks) * 100).toFixed(1) : "0.0";

  return (
    <WorkspaceLayout area="brand">
      <Toast
        show={toastInfo.show}
        title={toastInfo.title}
        message={toastInfo.message}
        onClose={() => setToastInfo({ show: false, title: "", message: "" })}
      />

      <div className="page-header mb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="eyebrow !mb-0">Attribution Engine</span>
            <SampleTag text="Live Sales Tracking" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Coupons & Order Attribution
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xl mt-1">
            Track affiliate coupon performance, customer click-throughs, and exact revenue attributed to each creator.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="stats-grid mb-6">
        <StatCard
          label="Attributed Revenue"
          value={`₹${totalCouponRevenue.toLocaleString("en-IN")}`}
          icon={DollarSign}
          subtext="Direct coupon sales"
        />
        <StatCard
          label="Tracked Orders"
          value={totalCouponOrders.toLocaleString("en-IN")}
          icon={ShoppingCart}
          subtext="Total checkouts"
        />
        <StatCard
          label="Avg Conversion Rate"
          value={`${avgConversionRate}%`}
          icon={TrendingUp}
          subtext="Click to redemption"
        />
        <StatCard
          label="Active Creator Codes"
          value={coupons.length.toString()}
          icon={Tag}
          subtext="Active in market"
        />
      </div>

      {/* Interactive Simulation Sandbox */}
      <div className="panel p-5 mb-6 bg-gradient-to-r from-purple-50/70 via-white to-purple-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-purple-950/20 border-purple-200 dark:border-purple-900/60">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-purple-100 dark:border-purple-900/40">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-purple-600" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Interactive Attribution Sandbox
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Simulate an end-customer order to verify real-time attribution updates across Brand, Creator, and Platform Analytics.
            </p>
          </div>
        </div>

        <form onSubmit={handleSimulateOrder} className="mt-4 flex flex-wrap items-end gap-3 text-xs">
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Select Promo Code
            </label>
            <select
              value={selectedCouponCode}
              onChange={(e) => setSelectedCouponCode(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono font-bold text-xs"
            >
              {coupons.map((c) => (
                <option key={c.id} value={c.code}>
                  {c.code} ({c.influencer} · {c.campaign})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Cart Order Total (₹)
            </label>
            <input
              type="number"
              value={testAmount}
              onChange={(e) => setTestAmount(parseInt(e.target.value, 10) || 0)}
              className="w-32 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono font-bold text-xs"
            />
          </div>

          <button
            type="submit"
            className="btn-primary !text-xs !py-2 !px-4 flex items-center gap-1.5"
          >
            <Play size={13} />
            <span>Simulate Customer Order</span>
          </button>
        </form>
      </div>

      {/* Coupons Table */}
      <div className="panel table-panel">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Coupon Code</th>
                <th>Creator Partner</th>
                <th>Associated Campaign</th>
                <th>Discount</th>
                <th>Link Clicks</th>
                <th>Redemptions</th>
                <th>Attributed GMV</th>
                <th>Creator Commission</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((coupon) => (
                <tr key={coupon.id}>
                  <td>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-xs px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 text-purple-700 dark:text-purple-300 border border-slate-200 dark:border-slate-700">
                        {coupon.code}
                      </span>
                      <button
                        onClick={() => handleCopy(coupon.code)}
                        className="text-slate-400 hover:text-slate-700 p-1"
                        title="Copy code"
                      >
                        {copiedCode === coupon.code ? (
                          <Check size={13} className="text-emerald-500" />
                        ) : (
                          <Copy size={13} />
                        )}
                      </button>
                    </div>
                  </td>
                  <td>
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {coupon.influencer}
                    </span>
                  </td>
                  <td>
                    <span className="text-xs text-slate-600 dark:text-slate-400">
                      {coupon.campaign}
                    </span>
                  </td>
                  <td>
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {coupon.discount}
                    </span>
                  </td>
                  <td>
                    <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
                      {coupon.clicks.toLocaleString("en-IN")}
                    </span>
                  </td>
                  <td>
                    <span className="font-mono font-bold text-xs text-slate-900 dark:text-slate-100">
                      {coupon.uses.toLocaleString("en-IN")}
                    </span>
                  </td>
                  <td>
                    <span className="font-mono font-bold text-xs text-emerald-600 dark:text-emerald-400">
                      ₹{coupon.revenue.toLocaleString("en-IN")}
                    </span>
                  </td>
                  <td>
                    <span className="font-mono text-xs text-slate-700 dark:text-slate-300">
                      ₹{(coupon.influencerEarnings || Math.round(coupon.revenue * 0.08)).toLocaleString("en-IN")}
                    </span>
                  </td>
                  <td>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                      {coupon.status}
                    </span>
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
