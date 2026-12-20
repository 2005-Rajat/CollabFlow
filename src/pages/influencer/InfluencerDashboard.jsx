import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Megaphone,
  ClipboardCheck,
  CircleDollarSign,
  TrendingUp,
  Clock3,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Send,
  Upload,
  AlertCircle,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  UserCheck,
  Camera,
  Video,
  Layers,
  Check,
  CreditCard,
} from "lucide-react";
import WorkspaceLayout from "../../layouts/WorkspaceLayout";
import { useAuth } from "../../context/AuthContext";
import { useAppContext } from "../../context/AppContext";
import StatCard from "../../components/StatCard";
import StatusBadge, { SampleTag } from "../../components/StatusBadge";
import HumanAvatar from "../../components/HumanAvatar";
import Toast from "../../components/Toast";

const money = (val) => `₹${Number(val).toLocaleString("en-IN")}`;

export default function InfluencerDashboard() {
  const { currentUser } = useAuth();
  const {
    collaborationRequests,
    deliverables,
    coupons,
    respondToCollaborationRequest,
    submitDeliverableDraft,
  } = useAppContext();

  // Current creator is Aarav Mehta (id: 1) by default or matched by currentUser
  const creatorId = currentUser?.id === 2 ? 1 : (currentUser?.id || 1);
  const creatorName = currentUser?.name || "Aarav Mehta";

  const [toastInfo, setToastInfo] = useState({ show: false, title: "", message: "" });
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [selectedDeliverable, setSelectedDeliverable] = useState(null);
  const [draftUrl, setDraftUrl] = useState("");
  const [draftNotes, setDraftNotes] = useState("");

  // Filter requests for this creator
  const myRequests = collaborationRequests.filter(
    (r) => r.influencerId === creatorId || r.influencerName === creatorName
  );
  const pendingRequests = myRequests.filter((r) => r.status === "Pending");

  // Filter deliverables for this creator
  const myDeliverables = deliverables.filter(
    (d) => d.influencerId === creatorId || d.influencer === creatorName
  );
  const pendingSubmission = myDeliverables.filter(
    (d) => d.status === "Not Started" || d.status === "In Progress" || d.status === "Revision Required"
  );

  // Filter coupons & earnings for this creator
  const myCoupons = coupons.filter(
    (c) => c.influencerId === creatorId || c.influencer === creatorName
  );
  const totalAttributedSales = myCoupons.reduce((acc, c) => acc + (c.revenue || 0), 0);
  const couponCommissions = myCoupons.reduce((acc, c) => acc + (c.influencerEarnings || 0), 0);
  const deliverableEarnings = myDeliverables
    .filter((d) => d.status === "Approved")
    .reduce((acc, d) => acc + (d.payment || 0), 0);
  const totalEarnings = deliverableEarnings + couponCommissions;

  const handleRespond = (requestId, status) => {
    respondToCollaborationRequest(requestId, status);
    setToastInfo({
      show: true,
      title: status === "Accepted" ? "Offer Accepted! 🎉" : "Offer Declined",
      message:
        status === "Accepted"
          ? "Campaign confirmed. New deliverable and coupon code generated."
          : "Declined collaboration offer.",
    });
  };

  const openSubmitModal = (deliverable) => {
    setSelectedDeliverable(deliverable);
    setDraftUrl(deliverable.contentUrl || "");
    setDraftNotes("");
    setSubmitModalOpen(true);
  };

  const handleConfirmSubmit = (e) => {
    e.preventDefault();
    if (!selectedDeliverable) return;

    submitDeliverableDraft(selectedDeliverable.id, {
      contentUrl: draftUrl,
      notes: draftNotes,
    });

    setSubmitModalOpen(false);
    setToastInfo({
      show: true,
      title: "Draft Submitted! 🚀",
      message: `Your draft for "${selectedDeliverable.title}" was submitted to the brand for review.`,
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

      {/* Header */}
      <div className="page-header mb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="eyebrow !mb-0">Creator Career Centre</span>
            <SampleTag text="Verified Creator Profile" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Welcome back, {creatorName.split(" ")[0]}.
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {pendingRequests.length > 0
              ? `You have ${pendingRequests.length} pending collaboration offer${
                  pendingRequests.length > 1 ? "s" : ""
                } awaiting response.`
              : `You have ${pendingSubmission.length} deliverable${
                  pendingSubmission.length !== 1 ? "s" : ""
                } currently in production.`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/influencer/profile"
            className="btn-secondary flex items-center gap-1.5 !text-xs !py-2.5 !px-3.5"
          >
            <UserCheck size={15} />
            <span>Edit Media Kit</span>
          </Link>
          <Link
            to="/influencer/deliverables"
            className="btn-primary flex items-center gap-2 !text-xs !py-2.5 !px-4"
          >
            <ClipboardCheck size={16} />
            <span>My Deliverables</span>
          </Link>
        </div>
      </div>

      {/* Creator Profile Strength & Verified Channels Bar */}
      <div className="panel p-5 mb-6 border-violet-200/60 dark:border-violet-900/40 bg-gradient-to-r from-violet-50/60 via-purple-50/30 to-white dark:from-violet-950/20 dark:via-purple-950/10 dark:to-slate-900">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-violet-100 dark:border-violet-900/30">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold text-violet-900 dark:text-violet-200 uppercase tracking-wider">
                Profile Completeness & Media Kit
              </span>
              <span className="text-xs font-extrabold text-emerald-600 bg-emerald-100/80 dark:bg-emerald-950/60 dark:text-emerald-400 px-2 py-0.5 rounded-full">
                85% Complete
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              A comprehensive media kit increases inbound brand sponsorship proposals by 3.2x.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-pink-50 dark:bg-pink-950/40 border border-pink-200 dark:border-pink-900/50 text-pink-700 dark:text-pink-300 font-medium">
              <Camera size={13} /> @{creatorName.toLowerCase().replace(/\s+/g, "")} · 540K
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-300 font-medium">
              <Video size={13} /> {creatorName} · 210K
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 text-emerald-700 dark:text-emerald-300 font-medium">
              <ShieldCheck size={13} /> Bank KYC Active
            </span>
          </div>
        </div>

        {/* Completeness Checklist */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 text-xs">
          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
            <div className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-600 dark:text-emerald-300 flex items-center justify-center shrink-0">
              <Check size={12} strokeWidth={3} />
            </div>
            <span className="font-medium text-[11px]">Bio & Niche Tags</span>
          </div>
          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
            <div className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-600 dark:text-emerald-300 flex items-center justify-center shrink-0">
              <Check size={12} strokeWidth={3} />
            </div>
            <span className="font-medium text-[11px]">Commercial Rate Card</span>
          </div>
          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
            <div className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-600 dark:text-emerald-300 flex items-center justify-center shrink-0">
              <Check size={12} strokeWidth={3} />
            </div>
            <span className="font-medium text-[11px]">Social Stats Sync</span>
          </div>
          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
            <Link
              to="/influencer/profile"
              className="flex items-center gap-2 text-violet-700 dark:text-violet-400 font-semibold hover:underline"
            >
              <div className="w-5 h-5 rounded-full bg-violet-100 dark:bg-violet-900/60 text-violet-700 dark:text-violet-300 flex items-center justify-center shrink-0">
                +
              </div>
              <span className="text-[11px]">Add Case Study Portfolio →</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Creator KPI Row */}
      <div className="stats-grid mb-6">
        <StatCard
          icon={Megaphone}
          label="Active Campaigns"
          value={myDeliverables.length.toString()}
          subtext="Contracted brand deals"
          tone="purple"
        />
        <StatCard
          icon={Clock3}
          label="Pending Submission"
          value={pendingSubmission.length.toString()}
          subtext="Drafts requiring upload"
          tone="orange"
        />
        <StatCard
          icon={CircleDollarSign}
          label="Total Earnings"
          value={money(totalEarnings)}
          subtext={`${money(deliverableEarnings)} fixed + ${money(couponCommissions)} commissions`}
          tone="green"
        />
        <StatCard
          icon={TrendingUp}
          label="Attributed Sales"
          value={money(totalAttributedSales)}
          subtext="From your follower discount codes"
          tone="blue"
        />
      </div>

      {/* Pending Collaboration Requests (Brand Outreach) */}
      {pendingRequests.length > 0 && (
        <section className="panel p-5 mb-6 border-purple-200 dark:border-purple-900/60 bg-gradient-to-r from-purple-50/50 to-white dark:from-purple-950/20 dark:to-slate-900">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-purple-100 dark:border-purple-900/40">
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-purple-600" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                New Collaboration Invitations ({pendingRequests.length})
              </h2>
            </div>
            <span className="text-xs font-semibold text-purple-700 dark:text-purple-300">
              Action Required
            </span>
          </div>

          <div className="space-y-3">
            {pendingRequests.map((req) => (
              <div
                key={req.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <strong className="text-sm font-bold text-slate-900 dark:text-white">
                      {req.campaignName}
                    </strong>
                    <span className="font-mono font-bold text-purple-600 bg-purple-50 dark:bg-purple-950 px-2 py-0.5 rounded">
                      ₹{Number(req.proposedFee).toLocaleString("en-IN")} Offer
                    </span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 mb-2 leading-relaxed">
                    "{req.message}"
                  </p>
                  <div className="text-[11px] text-slate-400">
                    Format: <strong>{req.deliverableType}</strong> · Received {req.createdAt}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleRespond(req.id, "Accepted")}
                    className="btn-primary !text-xs !py-1.5 !px-3.5 flex items-center gap-1.5"
                  >
                    <CheckCircle2 size={14} /> Accept Offer
                  </button>
                  <button
                    onClick={() => handleRespond(req.id, "Declined")}
                    className="btn-secondary !text-xs !py-1.5 !px-3 flex items-center gap-1.5 text-rose-600"
                  >
                    <XCircle size={14} /> Decline
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Deliverables In Progress Table */}
      <section className="panel table-panel mb-6">
        <div className="flex items-center justify-between p-5 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              My Active Deliverables ({myDeliverables.length})
            </h2>
            <p className="text-xs text-slate-500">
              Submit draft links and check review feedback from brands
            </p>
          </div>
          <Link
            to="/influencer/deliverables"
            className="text-xs font-semibold text-purple-600 hover:underline flex items-center gap-1"
          >
            Checklist View <ArrowRight size={13} />
          </Link>
        </div>

        {myDeliverables.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            No active deliverables currently assigned. Check campaign opportunities to apply!
          </div>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Campaign</th>
                  <th>Deliverable Title</th>
                  <th>Format</th>
                  <th>Due Date</th>
                  <th>Compensation</th>
                  <th>Status</th>
                  <th>Action</th>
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
                      <div>
                        <span className="text-xs font-medium text-slate-800 dark:text-slate-200 block">
                          {item.title}
                        </span>
                        {item.feedback && (
                          <span className="text-[10px] text-amber-600 dark:text-amber-400 line-clamp-1">
                            Note: {item.feedback}
                          </span>
                        )}
                      </div>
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
                        <span className="text-emerald-600 font-semibold text-xs inline-flex items-center gap-1">
                          <CheckCircle2 size={13} /> Payout Queued
                        </span>
                      ) : (
                        <button
                          onClick={() => openSubmitModal(item)}
                          className="table-action !text-xs !py-1 !px-2.5 flex items-center gap-1"
                        >
                          <Upload size={12} /> Submit Draft
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Coupon Codes & Attributed Earnings */}
      <section className="panel p-5">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              My Affiliate Promo Codes ({myCoupons.length})
            </h2>
            <p className="text-xs text-slate-500">
              Share your promo codes with followers to earn affiliate commissions
            </p>
          </div>
          <Link
            to="/influencer/earnings"
            className="text-xs font-semibold text-purple-600 hover:underline"
          >
            Earnings breakdown →
          </Link>
        </div>

        {myCoupons.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">
            No promo codes active yet. Codes are generated automatically upon campaign confirmation.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {myCoupons.map((coupon) => (
              <div
                key={coupon.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-xs"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono font-bold px-2 py-0.5 rounded bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300">
                    {coupon.code}
                  </span>
                  <span className="text-slate-500 font-semibold text-[11px]">{coupon.discount}</span>
                </div>
                <div className="space-y-1 text-slate-600 dark:text-slate-400">
                  <div className="flex justify-between">
                    <span>Campaign:</span>
                    <strong className="text-slate-800 dark:text-slate-200">{coupon.campaign}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Orders Attributed:</span>
                    <strong className="font-mono text-slate-800 dark:text-slate-200">{coupon.uses}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Follower GMV:</span>
                    <strong className="font-mono text-slate-900 dark:text-slate-100">
                      ₹{coupon.revenue.toLocaleString("en-IN")}
                    </strong>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-slate-200 dark:border-slate-700">
                    <span>Your Commission:</span>
                    <strong className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                      ₹{(coupon.influencerEarnings || Math.round(coupon.revenue * 0.08)).toLocaleString("en-IN")}
                    </strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Submit Draft Modal */}
      {submitModalOpen && selectedDeliverable && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Submit Content Draft
              </h3>
              <button
                onClick={() => setSubmitModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleConfirmSubmit} className="space-y-4 text-xs">
              <div>
                <p className="text-slate-500 mb-1">
                  Deliverable: <strong>{selectedDeliverable.title}</strong>
                </p>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Content URL (Instagram Reel / Google Drive / Unlisted YouTube) *
                </label>
                <input
                  type="url"
                  value={draftUrl}
                  onChange={(e) => setDraftUrl(e.target.value)}
                  placeholder="https://instagram.com/reel/... or https://drive.google.com/..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Creator Notes & Caption Preview
                </label>
                <textarea
                  rows={3}
                  value={draftNotes}
                  onChange={(e) => setDraftNotes(e.target.value)}
                  placeholder="Add notes for brand team, caption draft, and confirmation of coupon code tag..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSubmitModalOpen(false)}
                  className="btn-secondary !text-xs !py-2 !px-4"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary !text-xs !py-2 !px-4"
                >
                  Submit for Brand Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </WorkspaceLayout>
  );
}
