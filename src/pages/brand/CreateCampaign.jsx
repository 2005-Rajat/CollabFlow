import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Sparkles, CheckCircle2 } from "lucide-react";
import WorkspaceLayout from "../../layouts/WorkspaceLayout";
import { useAppContext } from "../../context/AppContext";

export default function CreateCampaignPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedCreatorId = searchParams.get("creator");
  const { influencers, createCampaign, sendCollaborationRequest } = useAppContext();

  const preselectedCreator = influencers.find(
    (i) => String(i.id) === preselectedCreatorId
  );

  const [form, setForm] = useState({
    name: "",
    description: "",
    category: preselectedCreator ? preselectedCreator.category : "Fashion",
    objective: "Brand Awareness & Conversions",
    budget: preselectedCreator ? String(preselectedCreator.price * 2) : "50000",
    startDate: new Date().toISOString().split("T")[0],
    endDate: new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
    targetAudience: "Urban youth 18-30 interested in " + (preselectedCreator?.category || "fashion"),
    targetLocation: "Pan-India Tier-1 Metros",
    deliverables: "1 Instagram Reel + 2 Stories",
  });

  const [error, setError] = useState("");

  const update = (key, value) => {
    setError("");
    setForm((curr) => ({ ...curr, [key]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      setError("Please provide a descriptive campaign title (e.g. Summer Streetwear Drop).");
      return;
    }
    if (!form.budget || Number(form.budget) <= 0) {
      setError("Please specify a valid budget allocation.");
      return;
    }
    if (!form.startDate || !form.endDate) {
      setError("Please specify both a start date and an end date.");
      return;
    }

    const created = createCampaign({
      name: form.name.trim(),
      category: form.category,
      objective: form.objective,
      description: form.description || "High-impact creator collaboration campaign.",
      budget: Number(form.budget),
      startDate: form.startDate,
      endDate: form.endDate,
      targetAudience: form.targetAudience,
      targetLocation: form.targetLocation,
    });

    // If a creator was preselected, dispatch an initial invite
    if (preselectedCreator && created) {
      sendCollaborationRequest({
        campaignId: created.id,
        influencerId: preselectedCreator.id,
        proposedFee: preselectedCreator.price,
        deliverableType: "Instagram Reel",
        message: `Welcome to our new campaign "${created.name}"!`,
      });
    }

    navigate(`/brand/campaigns/${created.id}`);
  };

  return (
    <WorkspaceLayout area="brand">
      <Link to="/brand/campaigns" className="back-link mb-4 inline-flex items-center text-xs text-slate-500 hover:text-purple-600">
        <ArrowLeft size={14} className="inline mr-1" /> Back to campaigns
      </Link>

      <div className="page-header mb-6">
        <div>
          <span className="eyebrow">Campaign Builder</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Launch a New Campaign
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xl mt-1">
            Define objectives, budget ceilings, and deliverables to kickstart creator collaborations.
          </p>
        </div>
      </div>

      <div className="panel max-w-2xl p-6">
        {error && (
          <div className="p-3 mb-5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5 text-xs">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Campaign Name *
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="e.g. Summer Streetwear 2026 Collection"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) => update("category", e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              >
                <option value="Fashion">Fashion & Streetwear</option>
                <option value="Beauty">Beauty & Skincare</option>
                <option value="Lifestyle">Lifestyle & Living</option>
                <option value="Technology">Technology & Devices</option>
                <option value="Food">Food & Beverage</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Total Budget (₹) *
              </label>
              <input
                type="number"
                value={form.budget}
                onChange={(e) => update("budget", e.target.value)}
                placeholder="50000"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono font-bold text-xs"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Campaign Objective
            </label>
            <input
              type="text"
              value={form.objective}
              onChange={(e) => update("objective", e.target.value)}
              placeholder="Brand Awareness, Product Launch, Coupon Redemptions..."
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Campaign Brief & Guidelines
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              placeholder="Outline product highlights, key messaging, and creative constraints for creators..."
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Start Date
              </label>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => update("startDate", e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                End Date
              </label>
              <input
                type="date"
                value={form.endDate}
                onChange={(e) => update("endDate", e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              />
            </div>
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800">
            <Link to="/brand/campaigns" className="btn-secondary !text-xs !py-2 !px-4">
              Cancel
            </Link>
            <button type="submit" className="btn-primary !text-xs !py-2 !px-5">
              Launch Campaign
            </button>
          </div>
        </form>
      </div>
    </WorkspaceLayout>
  );
}
