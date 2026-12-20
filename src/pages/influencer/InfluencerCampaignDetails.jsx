import React from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Megaphone, Calendar, DollarSign, Upload, CheckCircle2 } from "lucide-react";
import WorkspaceLayout from "../../layouts/WorkspaceLayout";
import { useAppContext } from "../../context/AppContext";
import StatusBadge, { SampleTag } from "../../components/StatusBadge";

export default function InfluencerCampaignDetails() {
  const { id } = useParams();
  const { campaigns, deliverables } = useAppContext();

  const campaign = campaigns.find((c) => String(c.id) === String(id)) || campaigns[0];
  const campaignDeliverables = deliverables.filter((d) => String(d.campaignId) === String(campaign.id));

  return (
    <WorkspaceLayout area="influencer">
      <Link
        to="/influencer/campaigns"
        className="back-link mb-4 inline-flex items-center text-xs text-slate-500 hover:text-purple-600"
      >
        <ArrowLeft size={14} className="inline mr-1" /> Back to campaigns
      </Link>

      <div className="page-header mb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="eyebrow !mb-0">{campaign.category} Brief</span>
            <SampleTag text="Contracted Campaign" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {campaign.name}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-2xl mt-1">
            {campaign.description}
          </p>
        </div>
      </div>

      <div className="panel p-6 max-w-3xl mb-6">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-3">
          Campaign Scope & Deliverables
        </h3>
        <div className="space-y-3 text-xs">
          {campaignDeliverables.map((del) => (
            <div
              key={del.id}
              className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex items-center justify-between"
            >
              <div>
                <strong className="block text-slate-900 dark:text-white">{del.title}</strong>
                <span className="text-slate-500">{del.requirements}</span>
              </div>
              <StatusBadge status={del.status} />
            </div>
          ))}
        </div>
      </div>
    </WorkspaceLayout>
  );
}
