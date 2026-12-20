import { useEffect, useState, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Search,
  Users,
  ExternalLink,
  RefreshCw,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Send,
  Video,
  Globe,
  Star,
  CheckCircle2,
  X,
  SlidersHorizontal,
  Flame,
  Bookmark,
  BookmarkCheck,
  Scale,
  Check,
  Filter,
  Layers,
  Heart,
  HelpCircle,
} from "lucide-react";
import WorkspaceLayout from "../../layouts/WorkspaceLayout";
import EmptyState from "../../components/EmptyState";
import {
  getDiscoveryStatus,
  searchOnlineOpenCreators,
  searchYouTubeCreators,
  getStoredYouTubeKey,
  setStoredYouTubeKey,
} from "../../services/discoveryApi";
import { useAppContext } from "../../context/AppContext";
import HumanAvatar from "../../components/HumanAvatar";
import Toast from "../../components/Toast";

const NICHES = [
  "All",
  "Entertainment",
  "Comedy",
  "Technology",
  "Fashion",
  "Fitness",
  "Finance",
  "Education",
  "Lifestyle",
  "Beauty",
  "Food",
  "Travel",
  "Gaming",
  "Photography",
  "Health and Wellness",
];

const FAMOUS_CREATOR_PILLS = [
  { name: "CarryMinati", niche: "Gaming & Roasting", query: "CarryMinati" },
  { name: "Bhuvan Bam", niche: "Comedy & Drama", query: "Bhuvan Bam" },
  { name: "MrBeast", niche: "Entertainment", query: "MrBeast" },
  { name: "MKBHD", niche: "Technology", query: "MKBHD" },
  { name: "Khaby Lame", niche: "Lifehacks", query: "Khaby Lame" },
  { name: "Ashish Chanchlani", niche: "Comedy", query: "Ashish Chanchlani" },
  { name: "Dhruv Rathee", niche: "Education", query: "Dhruv Rathee" },
  { name: "Technical Guruji", niche: "Tech", query: "Technical Guruji" },
  { name: "Komal Pandey", niche: "Fashion", query: "Komal Pandey" },
  { name: "Prajakta Koli", niche: "Entertainment", query: "Prajakta Koli" },
  { name: "BeerBiceps", niche: "Fitness & Podcast", query: "BeerBiceps" },
  { name: "Sharan Hegde", niche: "Finance", query: "Sharan Hegde" },
  { name: "Tech Burner", niche: "Technology", query: "Tech Burner" },
  { name: "Alakh Pandey", niche: "Education", query: "Alakh Pandey" },
  { name: "Zach King", niche: "Visual Magic", query: "Zach King" },
  { name: "Emma Chamberlain", niche: "High Fashion", query: "Emma Chamberlain" },
];

const formatFollowers = (count) => {
  if (!count && count !== 0) return "Not provided";
  if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
  if (count >= 1000) return `${(count / 1000).toFixed(0)}K`;
  return Number(count).toLocaleString();
};

export default function Influencers() {
  const {
    influencers: verifiedInfluencers,
    campaigns,
    shortlist,
    toggleShortlist,
    sendCollaborationRequest,
  } = useAppContext();

  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState(null);
  const [mode, setMode] = useState("catalog"); // "catalog" | "open_web" | "youtube"
  const [query, setQuery] = useState(searchParams.get("search") || "");
  const [platform, setPlatform] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [followerFilter, setFollowerFilter] = useState("all");
  const [engagementFilter, setEngagementFilter] = useState("all");
  const [sortBy, setSortBy] = useState("followers_desc");
  const [activeCollection, setActiveCollection] = useState(
    searchParams.get("shortlisted") === "true" ? "shortlist" : "all"
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [liveResults, setLiveResults] = useState([]);
  const [toastInfo, setToastInfo] = useState({ show: false, title: "", message: "" });

  // Comparison State
  const [selectedForCompare, setSelectedForCompare] = useState([]);
  const [compareModalOpen, setCompareModalOpen] = useState(false);

  // YouTube API Key management
  const [ytKey, setYtKey] = useState(() => getStoredYouTubeKey());
  const [ytConfigOpen, setYtConfigOpen] = useState(false);

  // Invite Modal
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [selectedCreator, setSelectedCreator] = useState(null);
  const [selectedCampaignId, setSelectedCampaignId] = useState(campaigns[0]?.id || 1);
  const [offerFee, setOfferFee] = useState(50000);
  const [deliverableType, setDeliverableType] = useState("Instagram Reel");
  const [inviteMessage, setInviteMessage] = useState("");

  useEffect(() => {
    getDiscoveryStatus()
      .then(setStatus)
      .catch((e) => setStatus({ connected: false, message: e.message }));
  }, []);

  const handleLiveWebSearch = async (overrideQuery) => {
    const q = (overrideQuery ?? query).trim();
    if (!q) return;
    setLoading(true);
    setError("");
    try {
      if (mode === "youtube") {
        const res = await searchYouTubeCreators(q, ytKey);
        setLiveResults(res.items);
      } else {
        const res = await searchOnlineOpenCreators(q);
        setLiveResults(res.items);
      }
    } catch (err) {
      setLiveResults([]);
      setError(err.message || "Failed to complete live online search.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenInvite = (creator) => {
    setSelectedCreator(creator);
    setOfferFee(creator.price || 50000);
    setInviteMessage(
      `Hi ${creator.name}, our brand loved your creative work and would love to partner with you for our upcoming brand campaign!`
    );
    setInviteModalOpen(true);
  };

  const handleConfirmInvite = (e) => {
    e.preventDefault();
    if (!selectedCreator) return;
    sendCollaborationRequest({
      campaignId: selectedCampaignId,
      influencerId: selectedCreator.id,
      proposedFee: offerFee,
      deliverableType,
      message: inviteMessage,
    });
    setInviteModalOpen(false);
    setToastInfo({
      show: true,
      title: "Proposal Dispatched! ✉️",
      message: `Collaboration proposal for ₹${Number(offerFee).toLocaleString(
        "en-IN"
      )} sent to ${selectedCreator.name}.`,
    });
  };

  const handleToggleCompare = (creator) => {
    if (selectedForCompare.some((c) => c.id === creator.id)) {
      setSelectedForCompare((prev) => prev.filter((c) => c.id !== creator.id));
    } else {
      if (selectedForCompare.length >= 3) {
        setToastInfo({
          show: true,
          title: "Comparison limit reached",
          message: "You can compare up to 3 creators side by side.",
        });
        return;
      }
      setSelectedForCompare((prev) => [...prev, creator]);
    }
  };

  // Filtered & Sorted Catalog
  const filteredCatalog = useMemo(() => {
    return (verifiedInfluencers || [])
      .filter((creator) => {
        // Query match
        const q = query.toLowerCase();
        const matchesQuery =
          !q ||
          creator.name?.toLowerCase().includes(q) ||
          creator.username?.toLowerCase().includes(q) ||
          creator.category?.toLowerCase().includes(q) ||
          creator.bio?.toLowerCase().includes(q) ||
          creator.location?.toLowerCase().includes(q);

        // Platform match
        const matchesPlatform =
          platform === "all" ||
          creator.primaryPlatform?.toLowerCase() === platform.toLowerCase() ||
          (Array.isArray(creator.platforms) &&
            creator.platforms.some((p) => p.toLowerCase() === platform.toLowerCase()));

        // Category match
        const matchesCategory =
          categoryFilter === "all" ||
          creator.category?.toLowerCase() === categoryFilter.toLowerCase();

        // Follower range match
        let matchesFollowers = true;
        const count = Number(creator.followers) || 0;
        if (followerFilter === "under_500k") matchesFollowers = count < 500000;
        else if (followerFilter === "500k_2m") matchesFollowers = count >= 500000 && count < 2000000;
        else if (followerFilter === "2m_10m") matchesFollowers = count >= 2000000 && count < 10000000;
        else if (followerFilter === "10m_plus") matchesFollowers = count >= 10000000;

        // Engagement match
        let matchesEngagement = true;
        const eng = Number(creator.engagement) || 0;
        if (engagementFilter === "5plus") matchesEngagement = eng >= 5;
        else if (engagementFilter === "8plus") matchesEngagement = eng >= 8;
        else if (engagementFilter === "10plus") matchesEngagement = eng >= 10;

        // Collection filter
        let matchesCollection = true;
        if (activeCollection === "shortlist") {
          matchesCollection = shortlist.includes(creator.id);
        } else if (activeCollection === "tech") {
          matchesCollection = creator.category === "Technology";
        } else if (activeCollection === "fashion") {
          matchesCollection = creator.category === "Fashion" || creator.category === "Beauty";
        }

        return (
          matchesQuery &&
          matchesPlatform &&
          matchesCategory &&
          matchesFollowers &&
          matchesEngagement &&
          matchesCollection
        );
      })
      .sort((a, b) => {
        if (sortBy === "followers_desc") return (b.followers || 0) - (a.followers || 0);
        if (sortBy === "followers_asc") return (a.followers || 0) - (b.followers || 0);
        if (sortBy === "engagement_desc") return (b.engagement || 0) - (a.engagement || 0);
        if (sortBy === "price_asc") return (a.price || 0) - (b.price || 0);
        if (sortBy === "price_desc") return (b.price || 0) - (a.price || 0);
        if (sortBy === "rating_desc") return (b.rating || 0) - (a.rating || 0);
        return 0;
      });
  }, [
    verifiedInfluencers,
    query,
    platform,
    categoryFilter,
    followerFilter,
    engagementFilter,
    activeCollection,
    shortlist,
    sortBy,
  ]);

  return (
    <WorkspaceLayout area="brand">
      <Toast
        show={toastInfo.show}
        title={toastInfo.title}
        message={toastInfo.message}
        onClose={() => setToastInfo({ show: false, title: "", message: "" })}
      />

      <main className="page-container pb-20">
        {/* Header */}
        <header className="page-header flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="eyebrow !mb-0">Influencer Intelligence</span>
              <span className="text-[11px] font-semibold text-purple-700 bg-purple-50 dark:bg-purple-950/60 dark:text-purple-300 px-2.5 py-0.5 rounded-full border border-purple-200 dark:border-purple-800 flex items-center gap-1">
                <ShieldCheck size={13} className="text-purple-600" /> Real-time Web Search & Authentic Creator Profiles
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Top Famous Content Creators
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
              Search and partner with famous digital icons (CarryMinati, Bhuvan Bam, MrBeast, MKBHD, Ashish Chanchlani, Khaby Lame, Dhruv Rathee, and more) or query real-time creator profiles from the live web.
            </p>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800/90 rounded-2xl border border-slate-200 dark:border-slate-700/80 text-xs font-semibold shadow-inner self-start md:self-auto flex-wrap">
            <button
              type="button"
              onClick={() => {
                setMode("catalog");
                setError("");
              }}
              className={`px-3 py-2 rounded-xl transition-all flex items-center gap-1.5 ${
                mode === "catalog"
                  ? "bg-purple-600 text-white shadow-md shadow-purple-900/20"
                  : "text-slate-600 dark:text-slate-400 hover:text-purple-600"
              }`}
            >
              <Star size={14} className={mode === "catalog" ? "fill-white/30" : ""} />
              <span>Famous Creators Directory ({verifiedInfluencers?.length || 24})</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode("open_web");
                setError("");
                if (query.trim() && liveResults.length === 0) handleLiveWebSearch();
              }}
              className={`px-3 py-2 rounded-xl transition-all flex items-center gap-1.5 ${
                mode === "open_web"
                  ? "bg-purple-600 text-white shadow-md shadow-purple-900/20"
                  : "text-slate-600 dark:text-slate-400 hover:text-purple-600"
              }`}
            >
              <Globe size={14} />
              <span>Live Web Search API</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode("youtube");
                setError("");
              }}
              className={`px-3 py-2 rounded-xl transition-all flex items-center gap-1.5 ${
                mode === "youtube"
                  ? "bg-purple-600 text-white shadow-md shadow-purple-900/20"
                  : "text-slate-600 dark:text-slate-400 hover:text-purple-600"
              }`}
            >
              <Video size={14} className="text-red-500" />
              <span>YouTube Live API</span>
            </button>
          </div>
        </header>

        {/* Famous Creator One-Click Quick Selectors */}
        <section className="mb-4">
          <div className="flex items-center gap-1.5 mb-2">
            <Flame size={15} className="text-amber-500" />
            <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Famous Creators on Web (1-Click Inspect)
            </span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
            {FAMOUS_CREATOR_PILLS.map((creator) => {
              const isSelected = query.toLowerCase() === creator.query.toLowerCase();
              return (
                <button
                  key={creator.name}
                  type="button"
                  onClick={() => {
                    setQuery(creator.query);
                    if (mode === "open_web" || mode === "youtube") {
                      handleLiveWebSearch(creator.query);
                    }
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border flex items-center gap-1.5 ${
                    isSelected
                      ? "bg-purple-600 text-white border-purple-600 shadow-sm"
                      : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-purple-300 dark:hover:border-purple-600"
                  }`}
                >
                  <span>{creator.name}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                      isSelected
                        ? "bg-purple-700 text-purple-100"
                        : "bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    {creator.niche}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Saved Creator Collections Bar */}
        {mode === "catalog" && (
          <section className="mb-4 p-3 rounded-2xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 flex items-center justify-between flex-wrap gap-2 text-xs">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                <Bookmark size={14} className="text-purple-600" /> Collections:
              </span>
              <button
                type="button"
                onClick={() => setActiveCollection("all")}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                  activeCollection === "all"
                    ? "bg-purple-600 text-white font-semibold"
                    : "bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:text-purple-600"
                }`}
              >
                All Creators ({verifiedInfluencers.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveCollection("shortlist")}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                  activeCollection === "shortlist"
                    ? "bg-purple-600 text-white font-semibold"
                    : "bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:text-purple-600"
                }`}
              >
                Saved Shortlist ({shortlist.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveCollection("tech")}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                  activeCollection === "tech"
                    ? "bg-purple-600 text-white font-semibold"
                    : "bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:text-purple-600"
                }`}
              >
                Tech Shortlist
              </button>
              <button
                type="button"
                onClick={() => setActiveCollection("fashion")}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                  activeCollection === "fashion"
                    ? "bg-purple-600 text-white font-semibold"
                    : "bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:text-purple-600"
                }`}
              >
                Beauty & Fashion
              </button>
            </div>

            {selectedForCompare.length > 0 && (
              <button
                type="button"
                onClick={() => setCompareModalOpen(true)}
                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold flex items-center gap-1.5 shadow-sm"
              >
                <Scale size={14} /> Compare ({selectedForCompare.length})
              </button>
            )}
          </section>
        )}

        {/* Filter Controls Toolbar */}
        <section className="panel p-4 mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
            {/* Search Input */}
            <div className="relative lg:col-span-2">
              <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder={
                  mode === "catalog"
                    ? "Search famous creators by name, handle, bio, or city..."
                    : "Enter creator name or channel to search live web..."
                }
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (mode === "open_web" || mode === "youtube")) {
                    handleLiveWebSearch();
                  }
                }}
                className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs focus:ring-2 focus:ring-purple-500/20"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Niche / Category Filter */}
            <div>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
              >
                {NICHES.map((n) => (
                  <option key={n} value={n.toLowerCase()}>
                    {n === "All" ? "All Niches" : n}
                  </option>
                ))}
              </select>
            </div>

            {/* Platform Filter */}
            <div>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
              >
                <option value="all">All Platforms</option>
                <option value="youtube">YouTube</option>
                <option value="instagram">Instagram</option>
                <option value="tiktok">TikTok</option>
              </select>
            </div>

            {/* Sort Options */}
            <div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
              >
                <option value="followers_desc">Most Followers</option>
                <option value="followers_asc">Least Followers</option>
                <option value="engagement_desc">Highest Engagement</option>
                <option value="price_asc">Lowest Rate Card</option>
                <option value="price_desc">Highest Rate Card</option>
                <option value="rating_desc">Top Rated (5.0★)</option>
              </select>
            </div>
          </div>

          {/* Secondary Filter Line (Followers + Engagement) */}
          {mode === "catalog" && (
            <div className="flex items-center gap-4 mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 flex-wrap">
              <span className="font-bold text-slate-700 dark:text-slate-300">Audience Scale:</span>
              <div className="flex items-center gap-1.5 flex-wrap">
                {[
                  ["all", "All Sizes"],
                  ["under_500k", "< 500K"],
                  ["500k_2m", "500K - 2M"],
                  ["2m_10m", "2M - 10M"],
                  ["10m_plus", "10M+ Mega"],
                ].map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setFollowerFilter(val)}
                    className={`px-2 py-0.5 rounded-md transition-all ${
                      followerFilter === val
                        ? "bg-purple-600 text-white font-semibold"
                        : "bg-slate-100 dark:bg-slate-800 hover:text-purple-600"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <span className="font-bold text-slate-700 dark:text-slate-300 ml-auto">Engagement:</span>
              <div className="flex items-center gap-1.5">
                {[
                  ["all", "All"],
                  ["5plus", "> 5%"],
                  ["8plus", "> 8% High"],
                  ["10plus", "> 10% Viral"],
                ].map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setEngagementFilter(val)}
                    className={`px-2 py-0.5 rounded-md transition-all ${
                      engagementFilter === val
                        ? "bg-purple-600 text-white font-semibold"
                        : "bg-slate-100 dark:bg-slate-800 hover:text-purple-600"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Live Search Trigger for Web/YouTube */}
          {(mode === "open_web" || mode === "youtube") && (
            <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs text-slate-400">
                {mode === "youtube"
                  ? "Queries YouTube Data API v3 for verified channels."
                  : "Queries online open creator graph for verified public accounts."}
              </span>
              <button
                type="button"
                onClick={() => handleLiveWebSearch()}
                disabled={loading || !query.trim()}
                className="btn-primary !text-xs !py-1.5 !px-3.5 flex items-center gap-1.5"
              >
                {loading ? (
                  <>
                    <RefreshCw size={13} className="animate-spin" /> Searching Live Web...
                  </>
                ) : (
                  <>
                    <Search size={13} /> Run Online Search
                  </>
                )}
              </button>
            </div>
          )}
        </section>

        {error && (
          <div
            className="panel p-4 my-4 bg-rose-50/50 dark:bg-rose-950/20 border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-300 text-xs flex items-center justify-between"
            role="alert"
          >
            <span>{error}</span>
            <button onClick={() => setError("")}>
              <X size={15} />
            </button>
          </div>
        )}

        {/* =========================================================
            TAB 1: FAMOUS CREATORS DIRECTORY (REAL PHOTOS PRESERVED)
        ========================================================= */}
        {mode === "catalog" && (
          <div>
            <div className="flex items-center justify-between my-4">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Displaying <strong>{filteredCatalog.length}</strong> top creators from the web
              </span>
              <span className="text-[11px] text-purple-600 dark:text-purple-400 font-medium flex items-center gap-1">
                <CheckCircle2 size={13} /> Verified Authentic Photographs
              </span>
            </div>

            {filteredCatalog.length === 0 ? (
              <EmptyState
                title="No creators found matching criteria"
                description="Try clearing your search terms or choosing a different category or follower scale filter."
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredCatalog.map((creator) => {
                  const isSaved = shortlist.includes(creator.id);
                  const isComparing = selectedForCompare.some((c) => c.id === creator.id);

                  return (
                    <article
                      key={creator.id}
                      className="panel p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 hover:border-purple-500/60 hover:shadow-xl hover:shadow-purple-950/10 transition-all flex flex-col justify-between group relative"
                    >
                      <div>
                        {/* Top Creator Header */}
                        <div className="flex items-start gap-3.5 mb-3">
                          <div className="relative">
                            <HumanAvatar
                              src={creator.avatar}
                              name={creator.name}
                              size={58}
                              rounded="16px"
                              className="ring-2 ring-purple-500/20 group-hover:ring-purple-500/50 transition-all"
                            />
                            <span
                              className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-purple-600 text-white flex items-center justify-center text-[10px] shadow"
                              title="Verified Creator Profile"
                            >
                              ✓
                            </span>
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <h2 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                                {creator.name}
                              </h2>
                              <span className="text-[10px] font-bold text-amber-500 flex items-center gap-0.5 shrink-0">
                                ★ {creator.rating || 4.9}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5 mt-0.5">
                              <p className="text-xs text-purple-600 dark:text-purple-400 font-semibold truncate">
                                {creator.username}
                              </p>
                              {creator.publicProfileUrl && (
                                <a
                                  href={creator.publicProfileUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-slate-400 hover:text-purple-600 transition-colors"
                                  title={`Open ${creator.name}'s official channel / social link`}
                                >
                                  <ExternalLink size={12} />
                                </a>
                              )}
                            </div>

                            <span className="text-[11px] text-slate-400 block truncate mt-0.5">
                              {creator.category} · {creator.location}
                            </span>
                          </div>
                        </div>

                        <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 my-2.5 leading-relaxed">
                          {creator.bio}
                        </p>

                        {/* Performance Metric Pill Grid */}
                        <dl className="grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 my-3 text-center">
                          <div className="border-r border-slate-200/80 dark:border-slate-700/60 pr-1">
                            <dt className="text-slate-400 text-[10px] uppercase font-semibold">Subscribers</dt>
                            <dd className="font-extrabold text-slate-900 dark:text-white text-xs mt-0.5">
                              {formatFollowers(creator.followers)}
                            </dd>
                          </div>
                          <div className="border-r border-slate-200/80 dark:border-slate-700/60 pr-1">
                            <dt className="text-slate-400 text-[10px] uppercase font-semibold">Engagement</dt>
                            <dd className="font-extrabold text-emerald-600 dark:text-emerald-400 text-xs mt-0.5">
                              {creator.engagement}%
                            </dd>
                          </div>
                          <div>
                            <dt className="text-slate-400 text-[10px] uppercase font-semibold">Deliverable</dt>
                            <dd className="font-extrabold text-purple-600 dark:text-purple-300 text-xs mt-0.5 truncate">
                              ₹{Number(creator.price || 50000).toLocaleString("en-IN")}
                            </dd>
                          </div>
                        </dl>
                      </div>

                      {/* Card Action Footer */}
                      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 mt-1">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleShortlist(creator.id)}
                            className={`p-1.5 rounded-lg border transition-all ${
                              isSaved
                                ? "bg-purple-50 text-purple-600 border-purple-200 dark:bg-purple-950 dark:border-purple-800"
                                : "text-slate-400 hover:text-slate-600 border-slate-200 dark:border-slate-700"
                            }`}
                            title={isSaved ? "Remove from shortlist" : "Add to shortlist"}
                          >
                            <Bookmark size={15} className={isSaved ? "fill-purple-600" : ""} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleCompare(creator)}
                            className={`p-1.5 rounded-lg border text-[11px] font-medium flex items-center gap-1 transition-all ${
                              isComparing
                                ? "bg-indigo-50 text-indigo-600 border-indigo-200 dark:bg-indigo-950 dark:border-indigo-800"
                                : "text-slate-400 hover:text-slate-600 border-slate-200 dark:border-slate-700"
                            }`}
                            title="Compare creator side-by-side"
                          >
                            <Scale size={14} />
                          </button>

                          <Link
                            to={`/brand/influencers/${creator.id}`}
                            className="p-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-purple-600"
                          >
                            View
                          </Link>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleOpenInvite(creator)}
                          className="btn-primary !text-xs !py-1.5 !px-3.5 flex items-center gap-1.5"
                        >
                          <Send size={13} /> Invite
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* =========================================================
            TAB 2 & 3: LIVE ONLINE SEARCH / YOUTUBE API
        ========================================================= */}
        {(mode === "open_web" || mode === "youtube") && (
          <div>
            {liveResults.length === 0 && !loading && (
              <div className="panel p-8 text-center my-6">
                <Search size={32} className="mx-auto text-purple-400 mb-2 opacity-60" />
                <h3 className="font-bold text-slate-900 dark:text-white text-sm mb-1">
                  Ready to search live online creator data
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto mb-4">
                  Type any creator name or click one of the quick selector pills above to perform a real-time web query.
                </p>
                <button
                  type="button"
                  onClick={() => handleLiveWebSearch("CarryMinati")}
                  className="btn-primary !text-xs !py-2 !px-4 inline-flex items-center gap-1.5"
                >
                  <Sparkles size={14} /> Try "CarryMinati"
                </button>
              </div>
            )}

            {liveResults.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 my-4">
                {liveResults.map((item, index) => (
                  <article
                    key={item.id || index}
                    className="panel p-5 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start gap-3.5 mb-3">
                        <HumanAvatar src={item.avatar} name={item.name} size={50} rounded="14px" />
                        <div className="min-w-0 flex-1">
                          <h4 className="font-bold text-slate-900 dark:text-white text-sm truncate">
                            {item.name}
                          </h4>
                          <p className="text-xs text-purple-600 font-mono truncate">{item.username}</p>
                          <span className="text-[11px] text-slate-400 block truncate mt-0.5">
                            {item.category || "Digital Creator"}
                          </span>
                        </div>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 mb-3">
                        {item.bio || "Public creator profile indexed from online registry."}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200">
                        {formatFollowers(item.followers)} Followers
                      </span>
                      <button
                        type="button"
                        onClick={() => handleOpenInvite(item)}
                        className="btn-primary !text-xs !py-1.5 !px-3 flex items-center gap-1"
                      >
                        <Send size={12} /> Invite
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Floating Comparison Drawer */}
        {selectedForCompare.length > 0 && (
          <aside aria-label="Creator comparison dock" className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 bg-slate-900/95 text-white backdrop-blur-md px-5 py-3 rounded-2xl shadow-2xl border border-purple-500/40 flex items-center gap-4 text-xs">
            <div className="flex items-center gap-2">
              <Scale size={16} className="text-purple-400" />
              <span>
                <strong>{selectedForCompare.length}</strong> of 3 creators selected
              </span>
            </div>

            <div className="flex items-center -space-x-2">
              {selectedForCompare.map((c) => (
                <HumanAvatar key={c.id} src={c.avatar} name={c.name} size={28} rounded="50%" className="border-2 border-slate-900" />
              ))}
            </div>

            <button
              type="button"
              onClick={() => setCompareModalOpen(true)}
              className="btn-primary !text-xs !py-1.5 !px-3 font-semibold flex items-center gap-1"
            >
              Compare Side-by-Side
            </button>

            <button
              type="button"
              onClick={() => setSelectedForCompare([])}
              className="text-slate-400 hover:text-white text-xs ml-1"
            >
              Clear
            </button>
          </aside>
        )}

        {/* Comparison Side-by-Side Modal */}
        {compareModalOpen && (
          <div className="modal-backdrop">
            <div className="modal-panel max-w-4xl p-6">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <Scale size={18} className="text-purple-600" />
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Creator Side-by-Side Comparison
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setCompareModalOpen(false)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {selectedForCompare.map((creator) => (
                  <div
                    key={creator.id}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-xs flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-3 mb-3">
                        <HumanAvatar src={creator.avatar} name={creator.name} size={48} rounded="14px" />
                        <div className="min-w-0">
                          <strong className="block text-slate-900 dark:text-white font-bold truncate">
                            {creator.name}
                          </strong>
                          <span className="text-[11px] text-purple-600 font-semibold truncate block">
                            {creator.username}
                          </span>
                          <span className="text-[10px] text-slate-400 block truncate">
                            {creator.category}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-2 py-3 border-y border-slate-100 dark:border-slate-700/60 my-2">
                        <div className="flex justify-between">
                          <span className="text-slate-500">Subscribers / Followers:</span>
                          <strong className="text-slate-900 dark:text-white font-mono">
                            {formatFollowers(creator.followers)}
                          </strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Engagement Rate:</span>
                          <strong className="text-emerald-600 font-mono">{creator.engagement}%</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Deliverable Fee:</span>
                          <strong className="text-purple-600 font-mono">
                            ₹{Number(creator.price || 50000).toLocaleString("en-IN")}
                          </strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Primary Platform:</span>
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {creator.primaryPlatform || "YouTube"}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Audience Confidence:</span>
                          <span className="font-bold text-purple-600 font-mono">{creator.confidenceScore || 98}%</span>
                        </div>
                      </div>

                      <p className="text-[11px] text-slate-500 line-clamp-3 mb-3">
                        {creator.bio}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setCompareModalOpen(false);
                        handleOpenInvite(creator);
                      }}
                      className="btn-primary !text-xs !py-2 w-full flex items-center justify-center gap-1.5"
                    >
                      <Send size={13} /> Invite This Creator
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Invite Proposal Dispatch Modal */}
        {inviteModalOpen && selectedCreator && (
          <div className="modal-backdrop">
            <div className="modal-panel max-w-lg p-6">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <HumanAvatar src={selectedCreator.avatar} name={selectedCreator.name} size={40} rounded="12px" />
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Partner with {selectedCreator.name}
                    </h3>
                    <p className="text-xs text-purple-600 font-mono">{selectedCreator.username}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setInviteModalOpen(false)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleConfirmInvite} className="space-y-4 text-xs">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Select Campaign
                  </label>
                  <select
                    value={selectedCampaignId}
                    onChange={(e) => setSelectedCampaignId(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                  >
                    {campaigns.map((camp) => (
                      <option key={camp.id} value={camp.id}>
                        {camp.name} ({camp.category}) — Budget: ₹{Number(camp.budget).toLocaleString("en-IN")}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Offered Fee (₹)
                    </label>
                    <input
                      type="number"
                      value={offerFee}
                      onChange={(e) => setOfferFee(e.target.value)}
                      min={1000}
                      step={1000}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                      required
                    />
                  </div>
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
                      <option value="Instagram Story">Instagram Story (4x)</option>
                      <option value="YouTube Dedicated Video">YouTube Dedicated Video</option>
                      <option value="YouTube Shorts">YouTube Shorts</option>
                      <option value="TikTok Post">TikTok Post</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Proposal Note
                  </label>
                  <textarea
                    value={inviteMessage}
                    onChange={(e) => setInviteMessage(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                    required
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setInviteModalOpen(false)}
                    className="btn-secondary !text-xs !py-2 !px-3"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-primary !text-xs !py-2 !px-4 flex items-center gap-1.5"
                  >
                    <Send size={14} /> Send Proposal
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </WorkspaceLayout>
  );
}
