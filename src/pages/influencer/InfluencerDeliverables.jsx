import React, { useState } from "react";
import {
  ClipboardCheck,
  CheckCircle2,
  Clock,
  AlertCircle,
  Upload,
  ExternalLink,
  MessageSquare,
  Eye,
  Check,
} from "lucide-react";
import WorkspaceLayout from "../../layouts/WorkspaceLayout";
import { useAuth } from "../../context/AuthContext";
import { useAppContext } from "../../context/AppContext";
import StatusBadge, { SampleTag } from "../../components/StatusBadge";
import EmptyState from "../../components/EmptyState";
import Toast from "../../components/Toast";

const money = (val) => `₹${Number(val).toLocaleString("en-IN")}`;

export default function InfluencerDeliverables() {
  const { currentUser } = useAuth();
  const { deliverables, submitDeliverableDraft } = useAppContext();

  const creatorId = currentUser?.id === 2 ? 1 : (currentUser?.id || 1);
  const creatorName = currentUser?.name || "Aarav Mehta";

  const [filter, setFilter] = useState("All");
  const [toastInfo, setToastInfo] = useState({ show: false, title: "", message: "" });
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [selectedDeliverable, setSelectedDeliverable] = useState(null);
  const [draftUrl, setDraftUrl] = useState("");
  const [draftNotes, setDraftNotes] = useState("");

  const myDeliverables = deliverables.filter(
    (d) => d.influencerId === creatorId || d.influencer === creatorName
  );

  const shown = myDeliverables.filter((item) => {
    if (filter === "All") return true;
    if (filter === "Action Needed") {
      return item.status === "Not Started" || item.status === "In Progress" || item.status === "Revision Required";
    }
    if (filter === "Under Review") {
      return item.status === "Submitted" || item.status === "Pending Review";
    }
    return item.status === filter;
  });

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
      title: "Draft Submitted for Review! 🎉",
      message: `Your draft link for "${selectedDeliverable.title}" was submitted to the brand.`,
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
            <span className="eyebrow !mb-0">Task Checklist</span>
            <SampleTag text="Content Submission Tracker" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            My Deliverables Checklist
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xl mt-1">
            Review brand creative guidelines, track submission deadlines, and upload drafts for approval.
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="filter-bar mb-6">
        {["All", "Action Needed", "Under Review", "Approved", "Revision Required"].map(
          (status) => (
            <button
              key={status}
              className={`filter-button ${filter === status ? "selected" : ""}`}
              onClick={() => setFilter(status)}
            >
              {status}
            </button>
          )
        )}
      </div>

      {/* Content Checklist */}
      {shown.length === 0 ? (
        <EmptyState
          image="/images/empty-states/empty-deliverables.svg"
          title="No deliverables in this view"
          description={`You have no deliverables matching "${filter}". You are fully caught up!`}
          actionLabel="Show all deliverables"
          onAction={() => setFilter("All")}
        />
      ) : (
        <div className="space-y-4">
          {shown.map((item) => {
            const isApproved = item.status === "Approved";
            const needsRevision = item.status === "Revision Required";

            return (
              <div
                key={item.id}
                className="panel p-5 hover:border-purple-300 dark:hover:border-purple-800 transition-all flex flex-col md:flex-row md:items-center justify-between gap-5"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    <span className="text-[11px] font-bold text-purple-600 uppercase tracking-wide">
                      {item.campaign}
                    </span>
                    <span className="text-slate-400">•</span>
                    <span className="text-xs text-slate-500 font-medium">{item.type}</span>
                    <StatusBadge status={item.status} />
                  </div>

                  <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
                    {item.title}
                  </h3>

                  {item.requirements && (
                    <p className="text-xs text-slate-600 dark:text-slate-400 mb-2 leading-relaxed">
                      <strong>Brand Guidelines:</strong> {item.requirements}
                    </p>
                  )}

                  {needsRevision && item.feedback && (
                    <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-800 dark:text-rose-200 mb-2">
                      <strong className="block font-semibold mb-0.5">Brand Revision Request:</strong>
                      {item.feedback}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 mt-2">
                    <span className="flex items-center gap-1 font-mono">
                      <Clock size={13} /> Due: {item.dueDate}
                    </span>
                    <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                      Compensation: {money(item.payment || 0)}
                    </span>
                    {item.contentUrl && (
                      <a
                        href={item.contentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-purple-600 hover:underline flex items-center gap-1 font-semibold"
                      >
                        <ExternalLink size={12} /> View Submitted Draft
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 self-start md:self-center shrink-0">
                  {isApproved ? (
                    <div className="text-right">
                      <span className="text-emerald-600 font-semibold text-xs inline-flex items-center gap-1">
                        <CheckCircle2 size={15} /> Approved & Ready for Payout
                      </span>
                      <small className="block text-[10px] text-slate-400">
                        {money(item.payment || 0)} scheduled
                      </small>
                    </div>
                  ) : (
                    <button
                      onClick={() => openSubmitModal(item)}
                      className="btn-primary !text-xs !py-2 !px-4 flex items-center gap-1.5"
                    >
                      <Upload size={14} />
                      {item.contentUrl ? "Update Draft Link" : "Submit Draft Link"}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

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
                  Content Preview URL (Instagram Reel / Google Drive / Frame.io) *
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
                  placeholder="Share details on hashtag tags, caption copy, and coupon code placement..."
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
