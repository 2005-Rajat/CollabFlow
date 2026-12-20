import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  Megaphone,
  Send,
  Sparkles,
  Star,
  ShieldCheck,
  MapPin,
  ExternalLink,
  Users,
  DollarSign,
  TrendingUp,
  Bookmark,
  BookmarkCheck,
} from "lucide-react";
import WorkspaceLayout from "../../layouts/WorkspaceLayout";
import { useAppContext } from "../../context/AppContext";
import HumanAvatar from "../../components/HumanAvatar";
import StatusBadge, { SampleTag } from "../../components/StatusBadge";
import Toast from "../../components/Toast";

export default function InfluencerProfilePage() {
  const { id } = useParams();
  const {
    influencers,
    deliverables,
    shortlist,
    toggleShortlist,
    campaigns,
    sendCollaborationRequest,
  } = useAppContext();

  const person =
    influencers.find((item) => String(item.id) === String(id)) || influencers[0];

  const personDeliverables = deliverables.filter(
    (d) => d.influencerId === person.id || d.influencer === person.name
  );

  const isShortlisted = shortlist.includes(person.id);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [selectedCampaignId, setSelectedCampaignId] = useState(campaigns[0]?.id || 1);
  const [offerFee, setOfferFee] = useState(person.price);
  const [inviteMessage, setInviteMessage] = useState(
    `Hi ${person.name}, we would love to partner with you on our upcoming brand campaign.`
  );
  const [toastInfo, setToastInfo] = useState({ show: false, title: "", message: "" });

  const handleSendInvite = (e) => {
    e.preventDefault();
    sendCollaborationRequest({
      campaignId: selectedCampaignId,
      influencerId: person.id,
      proposedFee: offerFee,
      deliverableType: "Instagram Reel",
      message: inviteMessage,
    });
    setInviteModalOpen(false);
    setToastInfo({
      show: true,
      title: "Proposal Dispatched! ✉️",
      message: `Collaboration offer of ₹${Number(offerFee).toLocaleString("en-IN")} sent to ${person.name}.`,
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

      <Link
        to="/brand/influencers"
        className="back-link mb-4 inline-flex items-center text-xs text-slate-500 hover:text-purple-600"
      >
        <ArrowLeft size={14} className="inline mr-1" /> Back to creators directory
      </Link>

      {/* Hero Section */}
      <section className="panel p-6 mb-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <HumanAvatar
              src={person.avatar}
              name={person.name}
              size={80}
              rounded="20px"
            />

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="eyebrow !mb-0">{person.category} Creator</span>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950 px-2 py-0.5 rounded-full">
                  <ShieldCheck size={13} />
                  Verified Public Record
                </span>
                <SampleTag text="Demo Profile" />
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mb-1">
                {person.name}
              </h1>

              <p className="text-xs text-slate-500 dark:text-slate-400">
                {person.username} · Based in {person.location}
              </p>

              <div className="flex flex-wrap items-center gap-2 mt-3 text-xs">
                <span className="px-2.5 py-1 rounded-md bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-300 font-semibold">
                  {person.category}
                </span>
                {(person.platforms || []).map((platform) => (
                  <span
                    key={platform}
                    className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium"
                  >
                    {platform}
                  </span>
                ))}
                {person.publicProfileUrl && (
                  <a
                    href={person.publicProfileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-purple-600 hover:underline font-semibold ml-1"
                  >
                    Public Handle <ExternalLink size={12} />
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-stretch md:self-auto">
            <button
              onClick={() => toggleShortlist(person.id)}
              className={`btn-secondary !text-xs !py-2.5 !px-3.5 flex items-center justify-center gap-1.5 ${
                isShortlisted ? "!text-purple-600 border-purple-300" : ""
              }`}
            >
              {isShortlisted ? (
                <>
                  <BookmarkCheck size={15} /> Shortlisted
                </>
              ) : (
                <>
                  <Bookmark size={15} /> Shortlist
                </>
              )}
            </button>
            <button
              onClick={() => setInviteModalOpen(true)}
              className="btn-primary !text-xs !py-2.5 !px-4 flex-1 md:flex-none flex items-center justify-center gap-1.5"
            >
              <Send size={15} /> Invite to Campaign
            </button>
          </div>
        </div>
      </section>

      {/* Details & Demographics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        {/* Left: Biography & Performance */}
        <div className="lg:col-span-7 space-y-6">
          <section className="panel p-5">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-2">
              Creator Dossier & Focus
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
              {person.bio}
            </p>

            {person.performanceNotes && (
              <div className="p-3.5 rounded-xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/50 text-xs">
                <strong className="block text-purple-900 dark:text-purple-200 font-semibold mb-1">
                  Brand Collaboration Performance Notes
                </strong>
                <p className="text-purple-700 dark:text-purple-300 text-[11px] leading-relaxed">
                  {person.performanceNotes}
                </p>
              </div>
            )}
          </section>

          {/* Audience Demographics */}
          <section className="panel p-5">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                Audience Demographics
              </h2>
              <span className="text-[11px] text-slate-400">
                Source: {person.audienceDemographics?.source || "Media Kit"}
              </span>
            </div>

            {person.audienceDemographics ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                  <span className="text-[10px] text-slate-400 block mb-1">Core Age Group</span>
                  <strong className="text-slate-900 dark:text-slate-100 text-xs">
                    {person.audienceDemographics.topAgeGroup}
                  </strong>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                  <span className="text-[10px] text-slate-400 block mb-1">Top Geographies</span>
                  <strong className="text-slate-900 dark:text-slate-100 text-xs">
                    {person.audienceDemographics.topGeography}
                  </strong>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                  <span className="text-[10px] text-slate-400 block mb-1">Gender Split</span>
                  <strong className="text-slate-900 dark:text-slate-100 text-xs">
                    {person.audienceDemographics.genderSplit}
                  </strong>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">
                Audience demographic breakdown currently unavailable for this creator.
              </p>
            )}
          </section>
        </div>

        {/* Right: Verified Metrics & Commercials */}
        <div className="lg:col-span-5 space-y-6">
          <section className="panel p-5">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-3">
              Catalog Metrics
            </h2>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Total Followers</span>
                <strong className="font-mono text-slate-900 dark:text-slate-100">
                  {(person.followers).toLocaleString("en-IN")}
                </strong>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Verified Engagement</span>
                <strong className="font-mono text-emerald-600 dark:text-emerald-400">
                  {person.engagement}%
                </strong>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Estimated Collaboration Fee</span>
                <strong className="font-mono text-slate-900 dark:text-slate-100">
                  ₹{person.price.toLocaleString("en-IN")}
                </strong>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Estimated Fee Range</span>
                <strong className="font-mono text-slate-700 dark:text-slate-300">
                  ₹{(person.estimatedFeeRange?.[0] || person.price * 0.85).toLocaleString("en-IN")} - ₹{(person.estimatedFeeRange?.[1] || person.price * 1.25).toLocaleString("en-IN")}
                </strong>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Historical Campaigns</span>
                <strong className="text-slate-700 dark:text-slate-300">
                  {person.completedCampaigns} completed
                </strong>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-slate-500">Last Verified Date</span>
                <strong className="text-slate-700 dark:text-slate-300">
                  {person.lastVerifiedDate}
                </strong>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Deliverables Assigned to This Creator */}
      <section className="panel p-5 mb-6">
        <div className="pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Active & Past Deliverables ({personDeliverables.length})
          </h2>
          <p className="text-xs text-slate-500">Content assignments with our brand</p>
        </div>

        {personDeliverables.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">
            No active deliverables currently assigned. Send an invitation above to start collaborating!
          </p>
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
                </tr>
              </thead>
              <tbody>
                {personDeliverables.map((item) => (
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
                      <strong className="text-xs font-mono text-slate-900 dark:text-slate-100">
                        ₹{item.payment?.toLocaleString("en-IN")}
                      </strong>
                    </td>
                    <td>
                      <StatusBadge status={item.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Collaboration Invite Modal */}
      {inviteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Invite {person.name}
              </h3>
              <button
                onClick={() => setInviteModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSendInvite} className="space-y-4 text-xs">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Select Campaign
                </label>
                <select
                  value={selectedCampaignId}
                  onChange={(e) => setSelectedCampaignId(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                >
                  {campaigns.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.category})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Proposed Compensation (₹)
                </label>
                <input
                  type="number"
                  value={offerFee}
                  onChange={(e) => setOfferFee(parseInt(e.target.value, 10) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono font-bold text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Invitation Message
                </label>
                <textarea
                  rows={3}
                  value={inviteMessage}
                  onChange={(e) => setInviteMessage(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setInviteModalOpen(false)}
                  className="btn-secondary !text-xs !py-2 !px-4"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary !text-xs !py-2 !px-4"
                >
                  Dispatch Offer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </WorkspaceLayout>
  );
}
