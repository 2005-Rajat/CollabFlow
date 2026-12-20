import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Send,
  Clock,
  CheckCircle2,
  XCircle,
  Filter,
  Sparkles,
  Plus,
  ArrowRight,
  ExternalLink,
} from "lucide-react";
import WorkspaceLayout from "../../layouts/WorkspaceLayout";
import { useAppContext } from "../../context/AppContext";
import HumanAvatar from "../../components/HumanAvatar";
import StatusBadge, { SampleTag } from "../../components/StatusBadge";
import EmptyState from "../../components/EmptyState";
import Toast from "../../components/Toast";

export default function RequestsPage() {
  const {
    collaborationRequests,
    campaigns,
    influencers,
    sendCollaborationRequest,
  } = useAppContext();

  const [filter, setFilter] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [toastInfo, setToastInfo] = useState({ show: false, title: "", message: "" });

  const [campaignId, setCampaignId] = useState(campaigns[0]?.id || 1);
  const [influencerId, setInfluencerId] = useState(influencers[0]?.id || 1);
  const [proposedFee, setProposedFee] = useState(15000);
  const [deliverableType, setDeliverableType] = useState("Instagram Reel");
  const [message, setMessage] = useState("We would love to partner with you on our upcoming brand campaign.");

  const filteredRequests = collaborationRequests.filter((item) => {
    if (filter === "All") return true;
    return item.status.toLowerCase() === filter.toLowerCase();
  });

  const handleSend = (e) => {
    e.preventDefault();
    const result = sendCollaborationRequest({
      campaignId,
      influencerId,
      proposedFee,
      deliverableType,
      message,
    });

    if (result) {
      setModalOpen(false);
      setToastInfo({
        show: true,
        title: "Collaboration Request Sent! ✉️",
        message: `Proposal sent to ${result.influencerName} for ${result.campaignName}.`,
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
              <span className="eyebrow !mb-0">Partner Outreach</span>
              <SampleTag text="Real-time Lifecycle" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Collaboration Requests
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xl mt-1">
              Track creator outreach, monitor proposal acceptances, and auto-provision deliverables when accepted.
            </p>
          </div>

          <button
            onClick={() => setModalOpen(true)}
            className="btn-primary flex items-center gap-2 self-start sm:self-auto"
          >
            <Plus size={16} />
            <span>New Collaboration Offer</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="filter-bar mb-6">
        {["All", "Pending", "Accepted", "Declined"].map((status) => (
          <button
            key={status}
            className={`filter-button ${filter === status ? "selected" : ""}`}
            onClick={() => setFilter(status)}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Table or Empty State */}
      {filteredRequests.length === 0 ? (
        <EmptyState
          image="/images/empty-states/empty-requests.svg"
          title="No collaboration requests found"
          description={`There are currently no outreach requests marked as "${filter}". Launch a new invite or explore discovery.`}
          actionLabel="Invite a Creator"
          onAction={() => setModalOpen(true)}
        />
      ) : (
        <div className="panel table-panel">
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Creator</th>
                  <th>Target Campaign</th>
                  <th>Deliverable Format</th>
                  <th>Proposed Fee</th>
                  <th>Date Sent</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredRequests.map((req) => (
                  <tr key={req.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <HumanAvatar
                          src={req.influencerAvatar}
                          name={req.influencerName}
                          size={38}
                          rounded="50%"
                        />
                        <div>
                          <strong className="block text-slate-900 dark:text-slate-100 text-xs font-semibold">
                            {req.influencerName}
                          </strong>
                          <span className="text-[11px] text-slate-400 font-mono">
                            {req.influencerUsername}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {req.campaignName}
                      </span>
                    </td>
                    <td>
                      <span className="text-xs text-slate-600 dark:text-slate-400">
                        {req.deliverableType}
                      </span>
                    </td>
                    <td>
                      <span className="font-mono font-bold text-xs text-slate-900 dark:text-slate-100">
                        ₹{Number(req.proposedFee).toLocaleString("en-IN")}
                      </span>
                    </td>
                    <td>
                      <span className="text-xs text-slate-500">{req.createdAt}</span>
                    </td>
                    <td>
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          req.status === "Accepted"
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                            : req.status === "Pending"
                            ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                            : "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
                        }`}
                      >
                        {req.status === "Accepted" && <CheckCircle2 size={12} />}
                        {req.status === "Pending" && <Clock size={12} />}
                        {req.status === "Declined" && <XCircle size={12} />}
                        {req.status}
                      </span>
                    </td>
                    <td>
                      {req.status === "Accepted" ? (
                        <Link
                          to="/brand/deliverables"
                          className="text-xs font-semibold text-purple-600 hover:underline flex items-center gap-1"
                        >
                          View Deliverable <ArrowRight size={12} />
                        </Link>
                      ) : (
                        <span className="text-[11px] text-slate-400">Awaiting creator</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* New Offer Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Dispatch Collaboration Offer
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSend} className="space-y-4 text-xs">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Select Creator
                </label>
                <select
                  value={influencerId}
                  onChange={(e) => {
                    const id = Number(e.target.value);
                    setInfluencerId(id);
                    const creator = influencers.find((i) => i.id === id);
                    if (creator) setProposedFee(creator.price);
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                >
                  {influencers.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.name} ({i.category} · {i.username} · Base ₹{i.price.toLocaleString("en-IN")})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Select Campaign
                </label>
                <select
                  value={campaignId}
                  onChange={(e) => setCampaignId(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                >
                  {campaigns.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.category})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Deliverable Format
                  </label>
                  <select
                    value={deliverableType}
                    onChange={(e) => setDeliverableType(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                  >
                    <option value="Instagram Reel">Instagram Reel</option>
                    <option value="Instagram Story">Instagram Story</option>
                    <option value="YouTube Video">YouTube Video</option>
                    <option value="Dedicated Post">Dedicated Post</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Proposed Fee (₹)
                  </label>
                  <input
                    type="number"
                    value={proposedFee}
                    onChange={(e) => setProposedFee(parseInt(e.target.value, 10) || 0)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono font-bold text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Invitation Message & Brief
                </label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-secondary !text-xs !py-2 !px-4"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary !text-xs !py-2 !px-4"
                >
                  Send Invitation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </WorkspaceLayout>
  );
}
