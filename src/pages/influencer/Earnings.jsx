import React, { useState } from "react";
import {
  CircleDollarSign,
  TrendingUp,
  Tag,
  CreditCard,
  Copy,
  Check,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  ShieldCheck,
} from "lucide-react";
import WorkspaceLayout from "../../layouts/WorkspaceLayout";
import { useAuth } from "../../context/AuthContext";
import { useAppContext } from "../../context/AppContext";
import StatCard from "../../components/StatCard";
import StatusBadge, { SampleTag } from "../../components/StatusBadge";
import Toast from "../../components/Toast";

const money = (val) => `₹${Number(val).toLocaleString("en-IN")}`;

export default function EarningsPage() {
  const { currentUser } = useAuth();
  const { deliverables, coupons } = useAppContext();

  const creatorId = currentUser?.id === 2 ? 1 : (currentUser?.id || 1);
  const creatorName = currentUser?.name || "Aarav Mehta";

  const [copiedCode, setCopiedCode] = useState(null);
  const [toastInfo, setToastInfo] = useState({ show: false, title: "", message: "" });

  // Filter deliverables & coupons for this creator
  const myDeliverables = deliverables.filter(
    (d) => d.influencerId === creatorId || d.influencer === creatorName
  );
  const myCoupons = coupons.filter(
    (c) => c.influencerId === creatorId || c.influencer === creatorName
  );

  const approvedDeliverables = myDeliverables.filter((d) => d.status === "Approved");
  const fixedEarnings = approvedDeliverables.reduce((acc, d) => acc + (d.payment || 0), 0);
  const pendingFixedEarnings = myDeliverables
    .filter((d) => d.status !== "Approved")
    .reduce((acc, d) => acc + (d.payment || 0), 0);

  const totalCouponSales = myCoupons.reduce((acc, c) => acc + (c.revenue || 0), 0);
  const couponCommissions = myCoupons.reduce((acc, c) => acc + (c.influencerEarnings || 0), 0);
  const totalEarned = fixedEarnings + couponCommissions;

  const handleCopy = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
    setToastInfo({
      show: true,
      title: "Code Copied! 📋",
      message: `Your affiliate code "${code}" copied to clipboard.`,
    });
  };

  return (
    <WorkspaceLayout area="influencer">
      <Toast
        show={toastInfo.show}
        title={toastInfo.title}
        message={toastInfo.message}
        onClose={() => setToastInfo({ show: false, title: "", message: "" })}
      />

      <div className="page-header mb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="eyebrow !mb-0">Revenue & Compensation</span>
            <SampleTag text="Automated Payout Ledger" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Coupons & Earnings
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xl mt-1">
            Monitor deliverable payouts, affiliate commission earnings, and bank settlement queues.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="stats-grid mb-6">
        <StatCard
          icon={CircleDollarSign}
          label="Total Realized Earnings"
          value={money(totalEarned)}
          subtext="Approved fees + commissions"
          tone="green"
        />
        <StatCard
          icon={TrendingUp}
          label="Affiliate Commissions"
          value={money(couponCommissions)}
          subtext="From follower checkouts"
          tone="purple"
        />
        <StatCard
          icon={Tag}
          label="Attributed Follower GMV"
          value={money(totalCouponSales)}
          subtext="Total revenue generated"
          tone="blue"
        />
        <StatCard
          icon={Clock}
          label="Pending Review Payouts"
          value={money(pendingFixedEarnings)}
          subtext="Awaiting brand signoff"
          tone="orange"
        />
      </div>

      {/* Promo Codes Panel */}
      <section className="panel p-5 mb-6">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              My Active Affiliate Codes ({myCoupons.length})
            </h2>
            <p className="text-xs text-slate-500">
              Share these codes in your reel descriptions, stories, and bio links
            </p>
          </div>
        </div>

        {myCoupons.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">
            No active affiliate codes found. Codes are generated automatically when a collaboration is confirmed.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myCoupons.map((c) => (
              <div
                key={c.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-sm px-2.5 py-1 rounded bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300">
                        {c.code}
                      </span>
                      <button
                        onClick={() => handleCopy(c.code)}
                        className="text-slate-400 hover:text-slate-700 p-1"
                        title="Copy promo code"
                      >
                        {copiedCode === c.code ? (
                          <Check size={14} className="text-emerald-500" />
                        ) : (
                          <Copy size={14} />
                        )}
                      </button>
                    </div>
                    <span className="text-xs font-semibold text-purple-600 bg-purple-50 dark:bg-purple-950 px-2 py-0.5 rounded">
                      {c.discount}
                    </span>
                  </div>

                  <p className="text-slate-600 dark:text-slate-400 mb-3">
                    Campaign: <strong>{c.campaign}</strong>
                  </p>

                  <div className="grid grid-cols-3 gap-2 py-2 px-3 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 mb-2 text-center">
                    <div>
                      <span className="text-[10px] text-slate-400 block">Link Clicks</span>
                      <strong className="font-mono text-slate-800 dark:text-slate-200">{c.clicks}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Orders</span>
                      <strong className="font-mono text-slate-800 dark:text-slate-200">{c.uses}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Sales GMV</span>
                      <strong className="font-mono text-emerald-600 dark:text-emerald-400">
                        ₹{(c.revenue / 1000).toFixed(0)}k
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-[11px]">
                  <span className="text-slate-500">Commission Rate: {c.commissionRate || 8}%</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold font-mono">
                    Earned: ₹{(c.influencerEarnings || Math.round(c.revenue * 0.08)).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Deliverables Payout Breakdown */}
      <section className="panel table-panel mb-6">
        <div className="panel-heading">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Deliverables Payout Ledger ({myDeliverables.length})
            </h2>
            <p className="text-xs text-slate-500">
              Contracted compensation per milestone deliverable
            </p>
          </div>
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Campaign</th>
                <th>Deliverable Title</th>
                <th>Format</th>
                <th>Due Date</th>
                <th>Fixed Compensation</th>
                <th>Status</th>
                <th>Settlement</th>
              </tr>
            </thead>
            <tbody>
              {myDeliverables.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong className="text-xs text-slate-900 dark:text-slate-100">
                      {item.campaign}
                    </strong>
                  </td>
                  <td>
                    <span className="text-xs text-slate-700 dark:text-slate-300">
                      {item.title}
                    </span>
                  </td>
                  <td>
                    <span className="text-xs text-slate-500">{item.type}</span>
                  </td>
                  <td>
                    <span className="text-xs text-slate-500 font-mono">{item.dueDate}</span>
                  </td>
                  <td>
                    <span className="font-mono font-bold text-xs text-slate-900 dark:text-slate-100">
                      {money(item.payment || 0)}
                    </span>
                  </td>
                  <td>
                    <StatusBadge status={item.status} />
                  </td>
                  <td>
                    {item.status === "Approved" ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                        <CheckCircle2 size={13} /> Queued for Bank Payout
                      </span>
                    ) : (
                      <span className="text-[11px] text-slate-400">
                        Pending Content Signoff
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Bank & UPI Settlement Information */}
      <section className="panel p-5">
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <CreditCard size={18} className="text-purple-600" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Bank Account & UPI Settlement
            </h3>
          </div>
          <span className="inline-flex items-center gap-1 text-xs text-emerald-600 font-semibold bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded">
            <ShieldCheck size={13} /> Verified for Direct Payouts
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60">
            <span className="text-[10px] text-slate-400 block mb-0.5">Beneficiary Name</span>
            <strong className="text-slate-800 dark:text-slate-200">{creatorName}</strong>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60">
            <span className="text-[10px] text-slate-400 block mb-0.5">Primary UPI VPA</span>
            <strong className="font-mono text-slate-800 dark:text-slate-200">
              aarav.mehta@oksbi
            </strong>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60">
            <span className="text-[10px] text-slate-400 block mb-0.5">Payout Cycle</span>
            <strong className="text-slate-800 dark:text-slate-200">
              Bi-weekly (T+3 after Approval)
            </strong>
          </div>
        </div>
      </section>
    </WorkspaceLayout>
  );
}
