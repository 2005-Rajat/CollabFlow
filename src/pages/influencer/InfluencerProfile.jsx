import React, { useState } from "react";
import {
  User,
  ShieldCheck,
  DollarSign,
  Save,
  CheckCircle2,
  ExternalLink,
  Info,
} from "lucide-react";
import WorkspaceLayout from "../../layouts/WorkspaceLayout";
import { useAuth } from "../../context/AuthContext";
import { useAppContext } from "../../context/AppContext";
import HumanAvatar from "../../components/HumanAvatar";
import { SampleTag } from "../../components/StatusBadge";
import Toast from "../../components/Toast";

export default function InfluencerProfile() {
  const { currentUser } = useAuth();
  const { influencers } = useAppContext();

  const creatorId = currentUser?.id === 2 ? 1 : (currentUser?.id || 1);
  const existingCreator = influencers.find((i) => i.id === creatorId) || influencers[0];

  const [toastInfo, setToastInfo] = useState({ show: false, title: "", message: "" });
  const [profile, setProfile] = useState({
    name: existingCreator.name,
    username: existingCreator.username,
    category: existingCreator.category,
    location: existingCreator.location,
    bio: existingCreator.bio,
    price: existingCreator.price,
    storyRate: Math.round(existingCreator.price * 0.4),
    reelRate: existingCreator.price,
    ytRate: Math.round(existingCreator.price * 1.5),
    instagramHandle: existingCreator.username.replace("@", ""),
    youtubeChannel: "@aaravmehtavlogs",
  });

  const handleChange = (key, value) => {
    setProfile((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    setToastInfo({
      show: true,
      title: "Profile & Rate Card Updated! 💾",
      message: "Your creator media kit and rate card were saved successfully.",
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
            <span className="eyebrow !mb-0">Media Kit & Rates</span>
            <SampleTag text="Creator Profile Manager" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Creator Profile & Rate Card
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xl mt-1">
            Manage your public bio, connected social handles, and commercial rate card visible to brands.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Form */}
        <div className="lg:col-span-8">
          <form onSubmit={handleSave} className="space-y-6">
            {/* Identity Card */}
            <div className="panel p-6">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-4">
                Public Identity
              </h2>

              <div className="flex items-center gap-4 mb-5">
                <HumanAvatar
                  src={existingCreator.avatar}
                  name={profile.name}
                  size={64}
                  rounded="16px"
                />
                <div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950 px-2 py-0.5 rounded-full mb-1">
                    <ShieldCheck size={13} /> Verified Creator Account
                  </span>
                  <p className="text-xs text-slate-400">
                    Avatar synced with verified Instagram business account
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={profile.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Primary Handle
                  </label>
                  <input
                    type="text"
                    value={profile.username}
                    onChange={(e) => handleChange("username", e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Primary Niche / Category
                  </label>
                  <select
                    value={profile.category}
                    onChange={(e) => handleChange("category", e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                  >
                    <option value="Fashion">Fashion & Streetwear</option>
                    <option value="Beauty">Beauty & Skincare</option>
                    <option value="Lifestyle">Lifestyle & Home</option>
                    <option value="Technology">Technology & Coding</option>
                    <option value="Food">Food & Dining</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Home Base / Location
                  </label>
                  <input
                    type="text"
                    value={profile.location}
                    onChange={(e) => handleChange("location", e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                    required
                  />
                </div>
              </div>

              <div className="mt-4 text-xs">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Creator Biography
                </label>
                <textarea
                  rows={3}
                  value={profile.bio}
                  onChange={(e) => handleChange("bio", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                  required
                />
              </div>
            </div>

            {/* Commercial Rate Card */}
            <div className="panel p-6">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-2">
                Standard Commercial Rate Card (₹)
              </h2>
              <p className="text-xs text-slate-500 mb-4">
                These rates form the baseline for AI recommendations and incoming collaboration offers.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Dedicated Reel
                  </label>
                  <input
                    type="number"
                    value={profile.reelRate}
                    onChange={(e) => handleChange("reelRate", parseInt(e.target.value, 10) || 0)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono font-bold text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Story Frame (3x)
                  </label>
                  <input
                    type="number"
                    value={profile.storyRate}
                    onChange={(e) => handleChange("storyRate", parseInt(e.target.value, 10) || 0)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono font-bold text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    YouTube Integration
                  </label>
                  <input
                    type="number"
                    value={profile.ytRate}
                    onChange={(e) => handleChange("ytRate", parseInt(e.target.value, 10) || 0)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono font-bold text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="btn-primary !text-xs !py-2.5 !px-5 flex items-center gap-1.5"
              >
                <Save size={15} /> Save Changes
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Verified Stats Summary */}
        <div className="lg:col-span-4 space-y-6">
          <div className="panel p-5">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-3">
              Catalog Verification Status
            </h3>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-100 dark:border-purple-900/40">
                <span className="text-[10px] text-purple-700 dark:text-purple-300 font-bold block mb-1">
                  STATUS
                </span>
                <strong className="text-slate-900 dark:text-white text-sm flex items-center gap-1.5">
                  <ShieldCheck size={16} className="text-emerald-500" />
                  Verified Public Creator
                </strong>
                <p className="text-[11px] text-slate-500 mt-1">
                  Last verified on {existingCreator.lastVerifiedDate} via CollabFlow partner check.
                </p>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                <span className="text-[10px] text-slate-400 block mb-0.5">Confidence Metric</span>
                <strong className="text-slate-800 dark:text-slate-200 font-mono">
                  {existingCreator.confidenceScore || 92}% Reliability Score
                </strong>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                <span className="text-[10px] text-slate-400 block mb-0.5">Audience Source</span>
                <strong className="text-slate-800 dark:text-slate-200 text-xs">
                  {existingCreator.audienceDemographics?.source || "Media Kit Verified"}
                </strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </WorkspaceLayout>
  );
}
