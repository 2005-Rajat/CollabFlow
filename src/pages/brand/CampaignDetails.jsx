import React from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CircleDollarSign,
  Clock3,
  Eye,
  Megaphone,
  Plus,
  TrendingUp,
  Users,
  Calendar,
  Sparkles,
} from "lucide-react";
import WorkspaceLayout from "../../layouts/WorkspaceLayout";
import { useAppContext } from "../../context/AppContext";
import StatCard from "../../components/StatCard";
import StatusBadge, { SampleTag } from "../../components/StatusBadge";
import HumanAvatar from "../../components/HumanAvatar";

const money = (val) => `₹${Number(val).toLocaleString("en-IN")}`;

export default function CampaignDetailsPage() {
  const { id } = useParams();
  const { campaigns, deliverables, coupons, influencers } = useAppContext();

  const campaign =
    campaigns.find((item) => String(item.id) === String(id)) || campaigns[0];

  const campaignDeliverables = deliverables.filter(
    (item) => String(item.campaignId) === String(campaign.id)
  );

  const campaignCoupons = coupons.filter(
    (item) => String(item.campaignId) === String(campaign.id)
  );

  const totalAttributedSales = campaignCoupons.reduce((acc, c) => acc + (c.revenue || 0), 0);
  const totalOrders = campaignCoupons.reduce((acc, c) => acc + (c.uses || 0), 0);

  return (
    <WorkspaceLayout area="brand">
      <Link
        to="/brand/campaigns"
        className="back-link mb-4 inline-flex items-center text-xs text-slate-500 hover:text-purple-600"
      >
        <ArrowLeft size={14} className="inline mr-1" /> Back to campaigns
      </Link>

      <div className="page-header mb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="eyebrow !mb-0">{campaign.category}</span>
            <SampleTag text="Campaign Mission Control" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {campaign.name}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-2xl mt-1">
            {campaign.description}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link to="/brand/ai-assistant" className="btn-secondary !text-xs !py-2 !px-3.5 flex items-center gap-1.5">
            <Sparkles size={14} className="text-purple-600" />
            <span>AI Match Creators</span>
          </Link>
          <Link to="/brand/deliverables" className="btn-primary !text-xs !py-2 !px-3.5 flex items-center gap-1.5">
            <Plus size={14} />
            <span>Review Deliverables</span>
          </Link>
        </div>
      </div>

      {/* Campaign Stat Cards */}
      <div className="stats-grid mb-6">
        <StatCard
          icon={Users}
          label="Partner Creators"
          value={(campaign.influencersCount || campaignDeliverables.length || 0).toString()}
          subtext="Contracted partners"
        />
        <StatCard
          icon={CircleDollarSign}
          label="Campaign Spend"
          value={money(campaign.spent || 0)}
          subtext={`Budget: ${money(campaign.budget)}`}
        />
        <StatCard
          icon={TrendingUp}
          label="Attributed Revenue"
          value={money(totalAttributedSales)}
          subtext={`${totalOrders} tracked orders`}
        />
        <StatCard
          icon={Clock3}
          label="Deliverable Completion"
          value={`${campaignDeliverables.filter((d) => d.status === "Approved").length} / ${campaignDeliverables.length}`}
          subtext="Approved / total"
        />
      </div>

      {/* Deliverables Section */}
      <div className="panel p-5 mb-6">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Associated Deliverables ({campaignDeliverables.length})
            </h3>
            <p className="text-xs text-slate-500">Live draft status for this campaign</p>
          </div>
          <Link
            to="/brand/deliverables"
            className="text-xs font-semibold text-purple-600 hover:underline"
          >
            Manage on board →
          </Link>
        </div>

        {campaignDeliverables.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">
            No deliverables assigned yet. Send collaboration offers to activate creators.
          </p>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Creator</th>
                  <th>Deliverable Title</th>
                  <th>Format</th>
                  <th>Due Date</th>
                  <th>Fee</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {campaignDeliverables.map((del) => (
                  <tr key={del.id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <HumanAvatar
                          src={del.influencerAvatar || `/images/creators/${del.influencer.toLowerCase().replace(" ", "-")}.jpg`}
                          name={del.influencer}
                          size={32}
                          rounded="50%"
                        />
                        <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {del.influencer}
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
                        {del.title}
                      </span>
                    </td>
                    <td>
                      <span className="text-xs text-slate-500">{del.type}</span>
                    </td>
                    <td>
                      <span className="text-xs text-slate-500 font-mono">{del.dueDate}</span>
                    </td>
                    <td>
                      <span className="text-xs font-mono font-bold text-slate-900 dark:text-slate-100">
                        ₹{(del.payment || 0).toLocaleString("en-IN")}
                      </span>
                    </td>
                    <td>
                      <StatusBadge status={del.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Associated Coupons Section */}
      <div className="panel p-5">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Campaign Promo Codes ({campaignCoupons.length})
            </h3>
            <p className="text-xs text-slate-500">Sales attribution linked to this campaign</p>
          </div>
          <Link
            to="/brand/coupons"
            className="text-xs font-semibold text-purple-600 hover:underline"
          >
            View all coupons →
          </Link>
        </div>

        {campaignCoupons.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">
            No coupon codes active for this campaign yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {campaignCoupons.map((coupon) => (
              <div
                key={coupon.id}
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-xs"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono font-bold px-2 py-0.5 rounded bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300">
                    {coupon.code}
                  </span>
                  <span className="text-slate-500 text-[11px]">{coupon.discount}</span>
                </div>
                <div className="space-y-1 text-slate-600 dark:text-slate-400">
                  <div className="flex justify-between">
                    <span>Partner:</span>
                    <strong className="text-slate-800 dark:text-slate-200">{coupon.influencer}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Redemptions:</span>
                    <strong className="font-mono">{coupon.uses}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Attributed GMV:</span>
                    <strong className="font-mono text-emerald-600 dark:text-emerald-400">
                      ₹{coupon.revenue.toLocaleString("en-IN")}
                    </strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </WorkspaceLayout>
  );
}
