import React, { useState } from "react";
import { Check, CheckCircle2, Eye, Filter, Sparkles, X, XCircle, ExternalLink, MessageSquare } from "lucide-react";
import WorkspaceLayout from "../../layouts/WorkspaceLayout";
import { useAppContext } from "../../context/AppContext";
import HumanAvatar from "../../components/HumanAvatar";
import StatusBadge, { SampleTag } from "../../components/StatusBadge";
import EmptyState from "../../components/EmptyState";
import Toast from "../../components/Toast";

export default function DeliverablesPage() {
  const { deliverables, approveDeliverable, requestDeliverableRevision } = useAppContext();
  const [filter, setFilter] = useState("All");
  const [toastInfo, setToastInfo] = useState({ show: false, title: "", message: "" });
  const [selectedDeliverable, setSelectedDeliverable] = useState(null);
  const [revisionNotes, setRevisionNotes] = useState("");
  const [revisionModalOpen, setRevisionModalOpen] = useState(false);

  const shown = deliverables.filter((item) => filter === "All" || item.status === filter);

  const handleApprove = (id, influencerName) => {
    approveDeliverable(id, "Content adheres to brand guidelines and audio levels are balanced. Approved!");
    setToastInfo({
      show: true,
      title: "Deliverable approved! 🎉",
      message: `${influencerName}'s content was approved and marked ready for payout.`,
    });
  };

  const openRevisionModal = (item) => {
    setSelectedDeliverable(item);
    setRevisionNotes(item.feedback || "Please adjust brand tag placement to make it visible in the first 3 seconds.");
    setRevisionModalOpen(true);
  };

  const handleConfirmRevision = (e) => {
    e.preventDefault();
    if (!selectedDeliverable) return;
    requestDeliverableRevision(selectedDeliverable.id, revisionNotes);
    setRevisionModalOpen(false);
    setToastInfo({
      show: true,
      title: "Revision requested",
      message: `Revision guidelines sent to ${selectedDeliverable.influencer}.`,
    });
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
        <div>
          <div className="flex items-center gap-2 mb-2">
            <p className="eyebrow !mb-0">Deliverables Board</p>
            <SampleTag text="Live Approval Lifecycle" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Deliverable Tracker
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xl mt-1">
            Review creator drafts, give constructive feedback, and approve final content before publishing.
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="filter-bar mb-6">
        {["All", "Pending Review", "Submitted", "In Progress", "Approved", "Revision Required", "Not Started"].map(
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

      {/* Table or Empty State */}
      {shown.length === 0 ? (
        <EmptyState
          image="/images/empty-states/empty-deliverables.svg"
          title="No deliverables in this view"
          description={`There are currently no deliverables marked as "${filter}". Enjoy the calm!`}
          actionLabel="Show all deliverables"
          onAction={() => setFilter("All")}
        />
      ) : (
        <section className="panel table-panel">
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Creator</th>
                  <th>Campaign</th>
                  <th>Deliverable Title</th>
                  <th>Format</th>
                  <th>Due Date</th>
                  <th>Draft Content</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <HumanAvatar
                          src={item.influencerAvatar || `/images/creators/${item.influencer.toLowerCase().replace(" ", "-")}.jpg`}
                          name={item.influencer}
                          size={36}
                          rounded="50%"
                        />
                        <div>
                          <strong className="block text-slate-900 dark:text-slate-100 text-xs font-semibold">
                            {item.influencer}
                          </strong>
                          <small className="text-[10px] text-slate-400 font-mono">
                            {item.influencerUsername || "@creator"}
                          </small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {item.campaign}
                      </span>
                    </td>
                    <td>
                      <div>
                        <span className="text-xs font-medium text-slate-900 dark:text-slate-100 block">
                          {item.title}
                        </span>
                        {item.requirements && (
                          <span className="text-[10px] text-slate-400 line-clamp-1">
                            {item.requirements}
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className="text-xs text-slate-600 dark:text-slate-400">
                        {item.type}
                      </span>
                    </td>
                    <td>
                      <span className="text-xs text-slate-500 font-mono">
                        {item.dueDate}
                      </span>
                    </td>
                    <td>
                      {item.contentUrl ? (
                        <a
                          href={item.contentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-purple-600 hover:text-purple-700 font-semibold"
                        >
                          <Eye size={13} /> Review Link
                        </a>
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">Not uploaded</span>
                      )}
                    </td>
                    <td>
                      <StatusBadge status={item.status} />
                    </td>
                    <td>
                      {item.status === "Approved" ? (
                        <span className="text-emerald-600 font-semibold text-xs inline-flex items-center gap-1">
                          <CheckCircle2 size={14} /> Approved
                        </span>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <button
                            className="table-action !text-xs !py-1 !px-2.5"
                            onClick={() => handleApprove(item.id, item.influencer)}
                            title="Approve deliverable"
                          >
                            <Check size={13} /> Approve
                          </button>
                          <button
                            className="table-action subtle !text-xs !py-1 !px-2.5"
                            onClick={() => openRevisionModal(item)}
                            title="Request revision"
                          >
                            <X size={13} /> Revise
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Revision Modal */}
      {revisionModalOpen && selectedDeliverable && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Request Revisions
              </h3>
              <button
                onClick={() => setRevisionModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleConfirmRevision} className="space-y-4 text-xs">
              <div>
                <p className="text-slate-500 mb-1">
                  Deliverable: <strong>{selectedDeliverable.title}</strong> by <strong>{selectedDeliverable.influencer}</strong>
                </p>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Revision Notes & Guidelines
                </label>
                <textarea
                  rows={4}
                  value={revisionNotes}
                  onChange={(e) => setRevisionNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                  placeholder="Explain what needs adjustment (lighting, pacing, product visibility, audio)..."
                  required
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRevisionModalOpen(false)}
                  className="btn-secondary !text-xs !py-2 !px-4"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary !text-xs !py-2 !px-4"
                >
                  Send Revision Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </WorkspaceLayout>
  );
}
