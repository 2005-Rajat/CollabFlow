import React, { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Sparkles,
  Send,
  Sliders,
  DollarSign,
  Users,
  Target,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  ChevronRight,
  RefreshCw,
  Info,
  Layers,
  ArrowRight,
  ShieldCheck,
  HelpCircle,
} from "lucide-react";
import WorkspaceLayout from "../../layouts/WorkspaceLayout";
import { useAppContext } from "../../context/AppContext";
import HumanAvatar from "../../components/HumanAvatar";
import StatusBadge, { SampleTag } from "../../components/StatusBadge";
import Toast from "../../components/Toast";
import {
  parseCampaignBrief,
  generateRecommendations,
  DEFAULT_SCORING_WEIGHTS,
} from "../../services/recommendationEngine";

const SUGGESTED_PROMPTS = [
  {
    title: "Perfume Brand · ₹10,000 Budget",
    text: "I own a perfume brand. My target audience is 18–30 years old, primarily in urban India, interested in fragrance, beauty, fashion, and lifestyle. My total campaign budget is ₹10,000. Recommend the creators who are the best fit for my campaign and explain how I should distribute the budget.",
  },
  {
    title: "Streetwear Launch · ₹35,000 Budget",
    text: "Launching a seasonal summer streetwear line for Gen-Z urban youth in Delhi and Mumbai with ₹35,000 budget. Looking for fashion creators with over 7% engagement.",
  },
  {
    title: "Organic Skincare Serum · ₹20,000 Budget",
    text: "Introducing a clean vitamin C skincare serum for urban working women. Need trusted beauty creators on Instagram with high save rates and ₹20,000 total budget.",
  },
];

export default function AIAssistant() {
  const navigate = useNavigate();
  const {
    influencers,
    shortlist,
    toggleShortlist,
    sendCollaborationRequest,
    campaigns,
  } = useAppContext();

  // Initial user prompt
  const [promptInput, setPromptInput] = useState(SUGGESTED_PROMPTS[0].text);
  const [activeBrief, setActiveBrief] = useState(() => parseCampaignBrief(SUGGESTED_PROMPTS[0].text));
  const [isGenerating, setIsGenerating] = useState(false);
  const [showWeights, setShowWeights] = useState(false);
  const [weights, setWeights] = useState(DEFAULT_SCORING_WEIGHTS);
  const [toastInfo, setToastInfo] = useState({ show: false, title: "", message: "" });
  const [selectedCreatorForInvite, setSelectedCreatorForInvite] = useState(null);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteCampaignId, setInviteCampaignId] = useState(campaigns[0]?.id || 1);
  const [inviteOfferAmount, setInviteOfferAmount] = useState(10000);
  const [inviteMessage, setInviteMessage] = useState("");

  // Conversation history
  const [messages, setMessages] = useState([
    {
      sender: "ai",
      text: "Hello! I am your AI Campaign Strategist. Tell me your brand goals, target audience, and budget, and I will analyze verified creator metrics to recommend the highest-ROI creator lineup.",
      time: "Just now",
    },
    {
      sender: "user",
      text: SUGGESTED_PROMPTS[0].text,
      time: "Just now",
    },
  ]);

  // Recommendations calculated deterministically from activeBrief and weights
  const recommendationData = useMemo(() => {
    return generateRecommendations(influencers, activeBrief, weights);
  }, [influencers, activeBrief, weights]);

  // Handle Brief Submission
  const handleGenerate = (customText) => {
    const textToUse = customText || promptInput;
    if (!textToUse.trim()) return;

    setIsGenerating(true);
    setMessages((prev) => [
      ...prev,
      { sender: "user", text: textToUse, time: "Just now" },
    ]);

    setTimeout(() => {
      const parsed = parseCampaignBrief(textToUse);
      setActiveBrief(parsed);
      setIsGenerating(false);

      const budgetStr = `₹${parsed.budget.toLocaleString("en-IN")}`;
      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: `Extracted parameters: ${parsed.category} category, ${parsed.targetAge} target age in ${parsed.targetLocation}, and budget of ${budgetStr}. I have ranked creators and constructed an optimized budget allocation in the right panel.`,
          time: "Just now",
        },
      ]);
    }, 400);
  };

  // Handle Parameter Edits
  const updateBriefField = (field, value) => {
    setActiveBrief((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Open Invite Modal
  const openInviteModal = (creator) => {
    setSelectedCreatorForInvite(creator);
    setInviteOfferAmount(creator.price);
    setInviteMessage(
      `Hi ${creator.name}, we'd love to invite you to collaborate on our upcoming ${activeBrief.category} campaign.`
    );
    setInviteModalOpen(true);
  };

  // Send Invite
  const handleSendInvite = (e) => {
    e.preventDefault();
    if (!selectedCreatorForInvite) return;

    sendCollaborationRequest({
      campaignId: inviteCampaignId,
      influencerId: selectedCreatorForInvite.id,
      proposedFee: inviteOfferAmount,
      deliverableType: "Instagram Reel",
      message: inviteMessage,
    });

    setInviteModalOpen(false);
    setToastInfo({
      show: true,
      title: "Collaboration Request Dispatched! 🚀",
      message: `Offer of ₹${Number(inviteOfferAmount).toLocaleString("en-IN")} sent to ${selectedCreatorForInvite.name}.`,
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

      {/* Header */}
      <div className="page-header mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300">
                <Sparkles size={13} />
                AIDA AI Engine
              </span>
              <SampleTag text="Deterministic Scoring & Allocation" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              AI Campaign Assistant
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-2xl mt-1">
              Input your campaign brief to receive explainable creator matches, budget distribution plans, and data confidence flags grounded in actual catalog metrics.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowWeights((prev) => !prev)}
              className={`filter-button flex items-center gap-2 text-xs ${showWeights ? "selected" : ""}`}
            >
              <Sliders size={14} />
              {showWeights ? "Hide Scoring Weights" : "Adjust Scoring Weights"}
            </button>
          </div>
        </div>
      </div>

      {/* Configurable Weights Drawer */}
      {showWeights && (
        <div className="panel p-4 mb-6 bg-slate-50 dark:bg-slate-900/80 border-purple-200 dark:border-purple-900/50">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Sliders size={16} className="text-purple-600" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Transparent Multi-Factor Scoring Weights
              </h3>
            </div>
            <button
              onClick={() => setWeights(DEFAULT_SCORING_WEIGHTS)}
              className="text-xs text-purple-600 hover:text-purple-700 font-semibold flex items-center gap-1"
            >
              <RefreshCw size={12} /> Reset to Defaults
            </button>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            CollabFlow calculates match scores using a deterministic algorithm. Adjust relative weights to align with your brand's unique marketing priorities.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Niche Relevance: {Math.round(weights.nicheRelevance * 100)}%
              </label>
              <input
                type="range"
                min="0.05"
                max="0.6"
                step="0.05"
                value={weights.nicheRelevance}
                onChange={(e) => setWeights({ ...weights, nicheRelevance: parseFloat(e.target.value) })}
                className="w-full accent-purple-600"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Audience Fit: {Math.round(weights.audienceFit * 100)}%
              </label>
              <input
                type="range"
                min="0.05"
                max="0.6"
                step="0.05"
                value={weights.audienceFit}
                onChange={(e) => setWeights({ ...weights, audienceFit: parseFloat(e.target.value) })}
                className="w-full accent-purple-600"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Budget Fit: {Math.round(weights.budgetFit * 100)}%
              </label>
              <input
                type="range"
                min="0.05"
                max="0.6"
                step="0.05"
                value={weights.budgetFit}
                onChange={(e) => setWeights({ ...weights, budgetFit: parseFloat(e.target.value) })}
                className="w-full accent-purple-600"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Engagement Quality: {Math.round(weights.engagementQuality * 100)}%
              </label>
              <input
                type="range"
                min="0.05"
                max="0.5"
                step="0.05"
                value={weights.engagementQuality}
                onChange={(e) => setWeights({ ...weights, engagementQuality: parseFloat(e.target.value) })}
                className="w-full accent-purple-600"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Platform Suitability: {Math.round(weights.platformSuitability * 100)}%
              </label>
              <input
                type="range"
                min="0.05"
                max="0.4"
                step="0.05"
                value={weights.platformSuitability}
                onChange={(e) => setWeights({ ...weights, platformSuitability: parseFloat(e.target.value) })}
                className="w-full accent-purple-600"
              />
            </div>
          </div>
        </div>
      )}

      {/* Split-Screen Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* =========================================
            LEFT PANEL: Campaign Conversation & Brief
        ========================================= */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          {/* Conversation History Card */}
          <div className="panel p-4 flex flex-col h-[400px]">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                  Campaign Consultation
                </h3>
              </div>
              <span className="text-[11px] text-slate-400">Ground truth grounded</span>
            </div>

            {/* Message Stream */}
            <div className="flex-1 overflow-y-auto space-y-3 py-3 pr-1 text-xs">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col ${
                    m.sender === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[90%] p-3 rounded-xl leading-relaxed ${
                      m.sender === "user"
                        ? "bg-purple-600 text-white rounded-br-none"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-none"
                    }`}
                  >
                    {m.text}
                  </div>
                  <span className="text-[10px] text-slate-400 mt-0.5 px-1">{m.time}</span>
                </div>
              ))}
              {isGenerating && (
                <div className="flex items-center gap-2 text-xs text-purple-600 font-semibold p-2">
                  <RefreshCw size={14} className="animate-spin" />
                  Analyzing creator catalog & calculating score matrices...
                </div>
              )}
            </div>

            {/* Input Box */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleGenerate();
              }}
              className="pt-2 border-t border-slate-100 dark:border-slate-800 flex gap-2"
            >
              <input
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                placeholder="Ask follow-up question or specify new requirements..."
                className="flex-1 text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <button
                type="submit"
                disabled={isGenerating || !promptInput.trim()}
                className="px-3 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg flex items-center justify-center transition-colors disabled:opacity-50"
              >
                <Send size={14} />
              </button>
            </form>
          </div>

          {/* Quick Suggested Prompts */}
          <div className="panel p-4">
            <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
              Preset Campaign Briefs
            </h4>
            <div className="space-y-2">
              {SUGGESTED_PROMPTS.map((sp, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setPromptInput(sp.text);
                    handleGenerate(sp.text);
                  }}
                  className="w-full text-left p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-purple-300 dark:hover:border-purple-700 bg-white dark:bg-slate-900 hover:bg-purple-50/50 dark:hover:bg-purple-950/20 transition-all text-xs"
                >
                  <strong className="block text-slate-900 dark:text-slate-100 font-semibold mb-0.5">
                    {sp.title}
                  </strong>
                  <p className="text-slate-500 dark:text-slate-400 line-clamp-2 text-[11px]">
                    {sp.text}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Extracted & Editable Parameters */}
          <div className="panel p-4">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100 dark:border-slate-800">
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                Extracted Parameters
              </h4>
              <span className="text-[10px] text-purple-600 font-semibold">Editable</span>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Product Category
                </label>
                <select
                  value={activeBrief.category}
                  onChange={(e) => updateBriefField("category", e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                >
                  <option value="Beauty">Beauty & Cosmetics</option>
                  <option value="Fashion">Fashion & Streetwear</option>
                  <option value="Lifestyle">Lifestyle & Home</option>
                  <option value="Technology">Technology & Gadgets</option>
                  <option value="Food">Food & Beverage</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Total Budget (₹)
                  </label>
                  <input
                    type="number"
                    value={activeBrief.budget}
                    onChange={(e) => updateBriefField("budget", parseInt(e.target.value, 10) || 0)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Target Age
                  </label>
                  <input
                    type="text"
                    value={activeBrief.targetAge}
                    onChange={(e) => updateBriefField("targetAge", e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Target Geography
                </label>
                <input
                  type="text"
                  value={activeBrief.targetLocation}
                  onChange={(e) => updateBriefField("targetLocation", e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Campaign Objective
                </label>
                <input
                  type="text"
                  value={activeBrief.objective}
                  onChange={(e) => updateBriefField("objective", e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                />
              </div>
            </div>
          </div>
        </div>

        {/* =========================================
            RIGHT PANEL: Recommendations & Allocations
        ========================================= */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          {/* Budget Allocation Summary Box */}
          <div className="panel p-5 bg-gradient-to-br from-white to-purple-50/40 dark:from-slate-900 dark:to-purple-950/20 border-purple-200/90 dark:border-purple-900/60 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-purple-100 dark:border-purple-900/40">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-purple-600 text-white flex items-center justify-center font-bold">
                  ₹
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    Budget Distribution Strategy
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Target: ₹{activeBrief.budget.toLocaleString("en-IN")} Total Cap
                  </p>
                </div>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 rounded-full">
                Deterministic Allocation
              </span>
            </div>

            {recommendationData.budgetAllocations.singleOption && (
              <div className="mt-4 p-3 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                    <CheckCircle2 size={14} className="text-emerald-500" />
                    Recommended Strategy: {recommendationData.budgetAllocations.singleOption.title}
                  </span>
                  <span className="text-xs font-mono font-bold text-purple-600 dark:text-purple-400">
                    ₹{recommendationData.budgetAllocations.singleOption.totalCost.toLocaleString("en-IN")}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mb-2 leading-relaxed">
                  {recommendationData.budgetAllocations.singleOption.strategy}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] pt-2 border-t border-slate-100 dark:border-slate-700">
                  <span className="text-slate-500">
                    Deliverables: <strong>{recommendationData.budgetAllocations.singleOption.deliverablesDescription}</strong>
                  </span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                    Reserve Buffer: ₹{recommendationData.budgetAllocations.singleOption.remainingBudget.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            )}

            {recommendationData.budgetAllocations.warning && (
              <div className="mt-3 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex items-start gap-2 text-xs text-amber-800 dark:text-amber-200">
                <AlertTriangle size={15} className="flex-shrink-0 mt-0.5 text-amber-600" />
                <span>{recommendationData.budgetAllocations.warning}</span>
              </div>
            )}
          </div>

          {/* Ranked Creator Matches */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Ranked Creator Matches ({recommendationData.rankedCreators.length})
                </h3>
                <p className="text-xs text-slate-500">
                  Scored based on niche (30%), audience (25%), budget fit (20%), engagement (15%), platform (10%).
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {recommendationData.rankedCreators.map((rec) => {
                const creator = rec.creator;
                const isShortlisted = shortlist.includes(creator.id);

                return (
                  <div
                    key={rec.creatorId}
                    className="panel p-5 hover:border-purple-300 dark:hover:border-purple-800 transition-all relative overflow-hidden"
                  >
                    {/* Top Row: Creator Details + Match Badge */}
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-3">
                        <HumanAvatar
                          src={creator.avatar}
                          name={creator.name}
                          size={48}
                          rounded="12px"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                              {creator.name}
                            </h4>
                            <span className="text-xs text-slate-400 font-mono">
                              {creator.username}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-slate-500">
                            <span className="font-semibold text-slate-700 dark:text-slate-300">
                              {creator.category}
                            </span>
                            <span>•</span>
                            <span>{creator.location}</span>
                            <span>•</span>
                            <span className="text-slate-400">
                              {(creator.followers / 1000).toFixed(0)}k followers
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Match Score Badge */}
                      <div className="text-right flex-shrink-0">
                        <div
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                            rec.matchScore >= 85
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                              : rec.matchScore >= 70
                              ? "bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300"
                              : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                          }`}
                        >
                          <Sparkles size={11} />
                          {rec.matchScore}% Match
                        </div>
                        <div className="text-[11px] text-slate-400 mt-1 font-mono">
                          Est. Fee: ₹{creator.price.toLocaleString("en-IN")}
                        </div>
                      </div>
                    </div>

                    {/* Component Score Pills */}
                    <div className="grid grid-cols-5 gap-1.5 py-2 px-3 my-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 text-[10px]">
                      <div>
                        <span className="text-slate-400 block">Niche</span>
                        <strong className="text-slate-700 dark:text-slate-200">{rec.componentScores.niche}%</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Audience</span>
                        <strong className="text-slate-700 dark:text-slate-200">{rec.componentScores.audience}%</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Budget</span>
                        <strong className={rec.withinBudget ? "text-emerald-600 font-bold" : "text-amber-600"}>
                          {rec.componentScores.budget}%
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Engagement</span>
                        <strong className="text-slate-700 dark:text-slate-200">{creator.engagement}%</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Platforms</span>
                        <strong className="text-slate-700 dark:text-slate-200">{rec.componentScores.platform}%</strong>
                      </div>
                    </div>

                    {/* Why Recommended Reasons */}
                    <div className="mt-3 space-y-1.5 text-xs">
                      {rec.reasons.map((reason, i) => (
                        <div key={i} className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
                          <CheckCircle2 size={13} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span>{reason}</span>
                        </div>
                      ))}
                      {rec.risks.map((risk, i) => (
                        <div key={i} className="flex items-start gap-2 text-amber-700 dark:text-amber-300 text-[11px]">
                          <AlertTriangle size={13} className="text-amber-500 flex-shrink-0 mt-0.5" />
                          <span>{risk}</span>
                        </div>
                      ))}
                    </div>

                    {/* Data Provenance Disclaimer */}
                    <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[10px] text-slate-400">
                      <span>Source: {creator.dataSource} (Verified {creator.lastVerifiedDate})</span>
                      <span className="italic">Estimated rate · Contract required</span>
                    </div>

                    {/* Actions */}
                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                      <Link
                        to={`/brand/influencers/${creator.id}`}
                        className="text-xs text-purple-600 dark:text-purple-400 font-semibold hover:underline flex items-center gap-1"
                      >
                        View Full Dossier <ChevronRight size={13} />
                      </Link>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => toggleShortlist(creator.id)}
                          className={`btn-secondary !text-xs !py-1.5 !px-3 flex items-center gap-1.5 ${
                            isShortlisted ? "!text-purple-600 border-purple-300" : ""
                          }`}
                        >
                          {isShortlisted ? (
                            <>
                              <BookmarkCheck size={13} /> Shortlisted
                            </>
                          ) : (
                            <>
                              <Bookmark size={13} /> Shortlist
                            </>
                          )}
                        </button>
                        <button
                          onClick={() => openInviteModal(creator)}
                          className="btn-primary !text-xs !py-1.5 !px-3.5 flex items-center gap-1"
                        >
                          Send Collaboration Request <ArrowRight size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Collaboration Invite Modal */}
      {inviteModalOpen && selectedCreatorForInvite && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <HumanAvatar
                  src={selectedCreatorForInvite.avatar}
                  name={selectedCreatorForInvite.name}
                  size={40}
                  rounded="10px"
                />
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Invite {selectedCreatorForInvite.name}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Direct proposal dispatched to creator workspace
                  </p>
                </div>
              </div>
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
                  Associate Campaign
                </label>
                <select
                  value={inviteCampaignId}
                  onChange={(e) => setInviteCampaignId(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                >
                  {campaigns.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.category} · Budget ₹{c.budget.toLocaleString("en-IN")})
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
                  value={inviteOfferAmount}
                  onChange={(e) => setInviteOfferAmount(parseInt(e.target.value, 10) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono font-bold text-xs"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Catalog estimated fee: ₹{selectedCreatorForInvite.price.toLocaleString("en-IN")}
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Personalized Brief Invitation
                </label>
                <textarea
                  rows={3}
                  value={inviteMessage}
                  onChange={(e) => setInviteMessage(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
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
                  Confirm & Dispatch Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </WorkspaceLayout>
  );
}
