import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Megaphone,
  CheckCircle2,
  XCircle,
  Clock,
  Calendar,
  Sparkles,
  ArrowRight,
  Filter,
} from "lucide-react";
import WorkspaceLayout from "../../layouts/WorkspaceLayout";
import { useAuth } from "../../context/AuthContext";
import { useAppContext } from "../../context/AppContext";
import StatusBadge, { SampleTag } from "../../components/StatusBadge";
import EmptyState from "../../components/EmptyState";
import Toast from "../../components/Toast";

export default function InfluencerCampaigns() {
  const { currentUser } = useAuth();
  const {
    campaigns,
    collaborationRequests,
    deliverables,
    respondToCollaborationRequest,
  } = useAppContext();

  const creatorId = currentUser?.id === 2 ? 1 : (currentUser?.id || 1);
  const creatorName = currentUser?.name || "Aarav Mehta";

  const [filter, setFilter] = useState("all");
  const [toastInfo, setToastInfo] = useState({ show: false, title: "", message: "" });

  // Received invitations
  const myRequests = collaborationRequests.filter(
    (r) => r.influencerId === creatorId || r.influencerName === creatorName
  );

  // Active collaborations
  const myDeliverables = deliverables.filter(
    (d) => d.influencerId === creatorId || d.influencer === creatorName
  );
  const activeCampaignIds = [...new Set(myDeliverables.map((d) => d.campaignId))];
  const myActiveCampaigns = campaigns.filter((c) => activeCampaignIds.includes(c.id));

  // Available opportunities (public active campaigns)
  const availableOpportunities = campaigns.filter(
    (c) => c.status === "Active" && !activeCampaignIds.includes(c.id)
  );

  const handleRespond = (requestId, status) => {
    respondToCollaborationRequest(requestId, status);
    setToastInfo({
      show: true,
      title: status === "Accepted" ? "Offer Accepted! 🎉" : "Offer Declined",
      message:
        status === "Accepted"
          ? "Campaign confirmed. Check your deliverables tab to view requirements."
          : "Declined collaboration offer.",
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
            <span className="eyebrow !mb-0">Campaign Hub</span>
            <SampleTag text="Live Brand Deals" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Campaign Opportunities
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xl mt-1">
            Review brand collaboration proposals, accept direct offers, and explore open campaign briefs.
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="filter-bar mb-6">
        {[
          { key: "all", label: "All Deals & Invites" },
          { key: "invitations", label: `Direct Invitations (${myRequests.filter((r) => r.status === "Pending").length})` },
          { key: "active", label: `Active Collaborations (${myActiveCampaigns.length})` },
          { key: "open", label: `Open Opportunities (${availableOpportunities.length})` },
        ].map((tab) => (
          <button
            key={tab.key}
            className={`filter-button ${filter === tab.key ? "selected" : ""}`}
            onClick={() => setFilter(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Section 1: Direct Invitations */}
      {(filter === "all" || filter === "invitations") && (
        <div className="panel p-5 mb-6">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Direct Brand Invitations ({myRequests.length})
              </h2>
              <p className="text-xs text-slate-500">
                Offers dispatched specifically to your profile
              </p>
            </div>
          </div>

          {myRequests.length === 0 ? (
            <p className="text-xs text-slate-500 py-3 text-center">
              No direct invitations at the moment. Keep your profile and media kit updated!
            </p>
          ) : (
            <div className="space-y-3">
              {myRequests.map((req) => (
                <div
                  key={req.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <strong className="text-sm font-bold text-slate-900 dark:text-white">
                        {req.campaignName}
                      </strong>
                      <span className="font-mono font-bold text-purple-600 bg-purple-100 dark:bg-purple-950 px-2 py-0.5 rounded text-xs">
                        ₹{Number(req.proposedFee).toLocaleString("en-IN")} Proposed Fee
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          req.status === "Accepted"
                            ? "bg-emerald-100 text-emerald-800"
                            : req.status === "Pending"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {req.status}
                      </span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 mb-1 leading-relaxed">
                      "{req.message}"
                    </p>
                    <div className="text-[11px] text-slate-400">
                      Deliverable format: <strong>{req.deliverableType}</strong> · Received {req.createdAt}
                    </div>
                  </div>

                  {req.status === "Pending" && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => handleRespond(req.id, "Accepted")}
                        className="btn-primary !text-xs !py-1.5 !px-3.5 flex items-center gap-1"
                      >
                        <CheckCircle2 size={13} /> Accept Offer
                      </button>
                      <button
                        onClick={() => handleRespond(req.id, "Declined")}
                        className="btn-secondary !text-xs !py-1.5 !px-3 text-rose-600"
                      >
                        <XCircle size={13} /> Decline
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Section 2: Active Collaborations */}
      {(filter === "all" || filter === "active") && (
        <div className="panel p-5 mb-6">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Active Contracted Collaborations ({myActiveCampaigns.length})
              </h2>
              <p className="text-xs text-slate-500">Campaigns currently running with your participation</p>
            </div>
          </div>

          {myActiveCampaigns.length === 0 ? (
            <p className="text-xs text-slate-500 py-3 text-center">
              No active collaborations. Accept an invitation above to get started!
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myActiveCampaigns.map((camp) => (
                <div
                  key={camp.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/80 text-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-2">
                      <span className="text-[10px] font-bold text-purple-600 uppercase">
                        {camp.category}
                      </span>
                      <StatusBadge status={camp.status} />
                    </div>
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm mb-1">
                      {camp.name}
                    </h4>
                    <p className="text-slate-500 line-clamp-2 mb-3">
                      {camp.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between">
                    <span className="text-slate-400 text-[11px]">
                      Ends {camp.endDate}
                    </span>
                    <Link
                      to="/influencer/deliverables"
                      className="text-purple-600 font-semibold hover:underline flex items-center gap-1"
                    >
                      View Assigned Tasks <ArrowRight size={13} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Section 3: Open Opportunities */}
      {(filter === "all" || filter === "open") && (
        <div className="panel p-5">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Open Campaign Marketplace ({availableOpportunities.length})
              </h2>
              <p className="text-xs text-slate-500">Brand briefs currently seeking creator pitches</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {availableOpportunities.map((camp) => (
              <div
                key={camp.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-1 mb-2">
                    <span className="text-[10px] font-bold text-purple-600 uppercase">
                      {camp.category}
                    </span>
                    <span className="text-[11px] font-semibold text-emerald-600">
                      Budget: ₹{Number(camp.budget).toLocaleString("en-IN")}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm mb-1">
                    {camp.name}
                  </h4>
                  <p className="text-slate-500 line-clamp-2 mb-3">
                    {camp.description}
                  </p>
                  <div className="text-[11px] text-slate-400 mb-2">
                    Target audience: {camp.targetAudience}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between">
                  <span className="text-slate-400 text-[11px]">
                    Brand: {camp.brand}
                  </span>
                  <button
                    onClick={() => {
                      setToastInfo({
                        show: true,
                        title: "Application Pitch Sent! 📩",
                        message: `Your creator media kit and rate card were submitted for ${camp.name}.`,
                      });
                    }}
                    className="btn-secondary !text-xs !py-1 !px-3 text-purple-600 font-semibold"
                  >
                    Express Interest
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </WorkspaceLayout>
  );
}
