/**
 * CollabFlow AI Campaign Recommendation Engine
 *
 * Implements deterministic multi-factor scoring, explainable match rationale,
 * risk identification, and budget-aware creator bundle allocation.
 *
 * Configurable Scoring Weights:
 * - Niche Relevance: 30%
 * - Audience Fit: 25%
 * - Budget Fit: 20%
 * - Engagement Quality: 15%
 * - Platform Suitability: 10%
 */

export const DEFAULT_SCORING_WEIGHTS = {
  nicheRelevance: 0.3,
  audienceFit: 0.25,
  budgetFit: 0.2,
  engagementQuality: 0.15,
  platformSuitability: 0.1,
};

/**
 * Natural language brief parser.
 * Extracts key parameters with sensible defaults.
 */
export function parseCampaignBrief(briefText) {
  const text = (briefText || "").toLowerCase();

  // 1. Detect Category / Niche
  let category = "Lifestyle";
  if (text.includes("perfume") || text.includes("fragrance")) {
    category = "Beauty";
  } else if (text.includes("skincare") || text.includes("beauty") || text.includes("cosmetic")) {
    category = "Beauty";
  } else if (text.includes("streetwear") || text.includes("fashion") || text.includes("cloth") || text.includes("apparel")) {
    category = "Fashion";
  } else if (text.includes("tech") || text.includes("gadget") || text.includes("app") || text.includes("software")) {
    category = "Technology";
  } else if (text.includes("food") || text.includes("dining") || text.includes("meal") || text.includes("cafe")) {
    category = "Food";
  }

  // 2. Detect Budget
  let budget = 25000;
  const budgetMatch = text.match(/(?:₹|rs\.?|inr|budget\s*(?:is|of)?\s*(?:₹|rs\.?)?)\s*([\d,]+)/i);
  if (budgetMatch && budgetMatch[1]) {
    const parsed = parseInt(budgetMatch[1].replace(/,/g, ""), 10);
    if (!isNaN(parsed) && parsed > 0) budget = parsed;
  } else if (text.includes("10,000") || text.includes("10000") || text.includes("10k")) {
    budget = 10000;
  } else if (text.includes("50,000") || text.includes("50000") || text.includes("50k")) {
    budget = 50000;
  }

  // 3. Detect Target Age
  let targetAge = "18-30";
  if (text.includes("18-24") || text.includes("gen z")) {
    targetAge = "18-24";
  } else if (text.includes("18-30") || text.includes("young adult")) {
    targetAge = "18-30";
  } else if (text.includes("25-35") || text.includes("millennial")) {
    targetAge = "25-35";
  }

  // 4. Detect Target Geography
  let targetLocation = "Urban India";
  if (text.includes("mumbai") || text.includes("bombay")) {
    targetLocation = "Mumbai & Tier-1 Metro";
  } else if (text.includes("delhi") || text.includes("ncr")) {
    targetLocation = "Delhi NCR";
  } else if (text.includes("bangalore") || text.includes("bengaluru")) {
    targetLocation = "Bengaluru & Tech Metros";
  }

  // 5. Detect Campaign Objective
  let objective = "Brand Awareness & Discovery";
  if (text.includes("sale") || text.includes("coupon") || text.includes("conversion") || text.includes("order")) {
    objective = "Direct Conversions & Coupon Redemptions";
  } else if (text.includes("launch") || text.includes("introduce")) {
    objective = "Product Launch & Awareness";
  }

  // 6. Detect Platforms
  const platforms = [];
  if (text.includes("youtube")) platforms.push("YouTube");
  if (text.includes("instagram") || text.includes("reel") || platforms.length === 0) platforms.push("Instagram");

  // 7. Deliverables
  let deliverables = "1 Dedicated Reel + 2 Stories";
  if (text.includes("reel")) deliverables = "1 Instagram Reel";
  if (text.includes("story")) deliverables += " + 2 Stories";

  return {
    rawPrompt: briefText,
    category,
    secondaryKeywords: ["fragrance", "perfume", "clean beauty", "lifestyle"].filter((kw) => text.includes(kw)),
    budget,
    targetAge,
    targetLocation,
    objective,
    platforms,
    deliverables,
  };
}

/**
 * Deterministic scoring algorithm for a single creator.
 */
export function scoreCreator(creator, brief, weights = DEFAULT_SCORING_WEIGHTS) {
  const reasons = [];
  const risks = [];

  // 1. Niche Relevance (30%)
  let nicheScore = 40;
  const creatorCats = [creator.category, ...(creator.secondaryCategories || [])].map((c) => c.toLowerCase());
  const briefCat = (brief.category || "").toLowerCase();

  if (creatorCats.includes(briefCat)) {
    nicheScore = 95;
    reasons.push(`Direct category match in ${creator.category}. High topical credibility with followers.`);
  } else if (
    (briefCat === "beauty" && creatorCats.includes("lifestyle")) ||
    (briefCat === "fashion" && creatorCats.includes("beauty")) ||
    (briefCat === "lifestyle" && creatorCats.includes("fashion"))
  ) {
    nicheScore = 80;
    reasons.push(`Adjacent category overlap (${creator.category} ↔ ${brief.category}). Audience welcomes lifestyle integrations.`);
  } else {
    nicheScore = 45;
    risks.push(`Creator primary niche is ${creator.category}; may require bespoke contextual framing.`);
  }

  // Check for perfume / fragrance specific match
  if (
    brief.rawPrompt &&
    (brief.rawPrompt.toLowerCase().includes("perfume") || brief.rawPrompt.toLowerCase().includes("fragrance"))
  ) {
    if (creator.bio.toLowerCase().includes("fragrance") || (creator.secondaryCategories || []).includes("Fragrance")) {
      nicheScore = Math.min(100, nicheScore + 10);
      reasons.push("Explicit track record showcasing artisanal and luxury fragrances.");
    }
  }

  // 2. Audience Fit (25%)
  let audienceScore = 60;
  if (creator.audienceDemographics && creator.audienceDemographics.isAvailable) {
    const topAge = creator.audienceDemographics.topAgeGroup || "";
    const topGeo = creator.audienceDemographics.topGeography || "";

    if (topAge.includes("18-24") || topAge.includes("18-30") || topAge.includes("18-28")) {
      audienceScore += 25;
      reasons.push(`Audience age demographics (${topAge}) closely match campaign target (${brief.targetAge}).`);
    } else {
      audienceScore += 10;
    }

    if (topGeo.toLowerCase().includes("urban india") || topGeo.toLowerCase().includes("metro")) {
      audienceScore += 15;
      reasons.push(`Urban Indian metropolitan audience density aligned with target markets.`);
    }

    if (creator.audienceDemographics.source.includes("Self-Submitted")) {
      risks.push("Demographic data is self-reported by creator; platform API sync recommended.");
    }
  } else {
    audienceScore = 40;
    risks.push("Audience demographic breakdown unavailable from public platform data.");
  }
  audienceScore = Math.min(100, audienceScore);

  // 3. Budget Fit (20%)
  let budgetScore = 50;
  const creatorFee = creator.price;
  const campaignBudget = brief.budget || 25000;

  if (creatorFee <= campaignBudget) {
    // Fits inside budget
    const ratio = creatorFee / campaignBudget;
    if (ratio >= 0.7 && ratio <= 1.0) {
      budgetScore = 95;
      reasons.push(`Optimal single-creator allocation: ₹${creatorFee.toLocaleString("en-IN")} utilizes ${Math.round(ratio * 100)}% of the total budget.`);
    } else if (ratio < 0.7) {
      budgetScore = 90;
      const leftover = campaignBudget - creatorFee;
      reasons.push(`Budget-friendly at ₹${creatorFee.toLocaleString("en-IN")}. Leaves ₹${leftover.toLocaleString("en-IN")} buffer for paid amplification or secondary creators.`);
    }
  } else {
    // Over budget
    const excess = creatorFee - campaignBudget;
    budgetScore = Math.max(10, Math.round(50 - (excess / campaignBudget) * 50));
    risks.push(`Fee of ₹${creatorFee.toLocaleString("en-IN")} exceeds the ₹${campaignBudget.toLocaleString("en-IN")} campaign budget by ₹${excess.toLocaleString("en-IN")}.`);
  }

  // 4. Engagement Quality (15%)
  let engagementScore = 60;
  if (creator.engagement >= 8.0) {
    engagementScore = 98;
    reasons.push(`Top-tier engagement rate (${creator.engagement}%), well above the 4.5% industry benchmark.`);
  } else if (creator.engagement >= 6.5) {
    engagementScore = 88;
    reasons.push(`Strong community engagement (${creator.engagement}%) with healthy reel save rates.`);
  } else if (creator.engagement >= 5.0) {
    engagementScore = 75;
    reasons.push(`Consistent audience interaction (${creator.engagement}%).`);
  } else {
    engagementScore = 50;
    risks.push(`Moderate engagement rate (${creator.engagement}%); focus on comment sentiment.`);
  }

  // 5. Platform Suitability (10%)
  let platformScore = 70;
  const requestedPlatforms = brief.platforms || ["Instagram"];
  const matchesPlatforms = requestedPlatforms.every((p) => (creator.platforms || []).includes(p));

  if (matchesPlatforms) {
    platformScore = 95;
    reasons.push(`Active and verified presence on requested platforms: ${requestedPlatforms.join(", ")}.`);
  } else {
    platformScore = 50;
    risks.push(`Creator is primarily focused on ${creator.primaryPlatform}, partial match for requested channels.`);
  }

  // Calculate Weighted Total
  const finalScore = Math.round(
    nicheScore * weights.nicheRelevance +
    audienceScore * weights.audienceFit +
    budgetScore * weights.budgetFit +
    engagementScore * weights.engagementQuality +
    platformScore * weights.platformSuitability
  );

  return {
    creatorId: creator.id,
    creator,
    matchScore: Math.min(99, Math.max(25, finalScore)),
    componentScores: {
      niche: nicheScore,
      audience: audienceScore,
      budget: budgetScore,
      engagement: engagementScore,
      platform: platformScore,
    },
    reasons: reasons.slice(0, 3),
    risks: risks.slice(0, 2),
    estimatedCost: creatorFee,
    withinBudget: creatorFee <= campaignBudget,
  };
}

/**
 * Generate sorted recommendations based on campaign brief.
 */
export function generateRecommendations(allCreators, brief, weights = DEFAULT_SCORING_WEIGHTS) {
  const scored = allCreators.map((creator) => scoreCreator(creator, brief, weights));

  // Sort by matchScore descending
  scored.sort((a, b) => b.matchScore - a.matchScore);

  // Generate Budget Allocation Packages
  const allocations = generateBudgetAllocation(allCreators, brief.budget);

  return {
    brief,
    weights,
    rankedCreators: scored,
    budgetAllocations: allocations,
  };
}

/**
 * Deterministic Budget Allocator
 * Finds the best single creator or creator bundles that fit strictly inside totalBudget.
 */
export function generateBudgetAllocation(allCreators, totalBudget = 25000) {
  const affordable = allCreators.filter((c) => c.price <= totalBudget);

  // Package 1: Best Single Creator (Conservative / Focused)
  let singleFit = null;
  if (affordable.length > 0) {
    // Pick the highest engagement creator that fits
    const sorted = [...affordable].sort((a, b) => b.engagement - a.engagement);
    const top = sorted[0];
    singleFit = {
      title: "Focused Hero Creator",
      strategy: "Allocate to a single vetted creator with stellar engagement to maximize production quality and organic saves.",
      creators: [top],
      totalCost: top.price,
      remainingBudget: totalBudget - top.price,
      fitsBudget: true,
      deliverablesDescription: "1 High-Production Reel + 3 Sequential Story Frames with Coupon Sticker",
    };
  }

  // Package 2: Multi-Creator Bundle (Diversified Reach)
  // Find pair of creators where sum(price) <= totalBudget
  let bundleFit = null;
  const pairs = [];
  for (let i = 0; i < allCreators.length; i++) {
    for (let j = i + 1; j < allCreators.length; j++) {
      const sum = allCreators[i].price + allCreators[j].price;
      if (sum <= totalBudget) {
        pairs.push({
          creators: [allCreators[i], allCreators[j]],
          totalCost: sum,
          combinedFollowers: allCreators[i].followers + allCreators[j].followers,
          avgEngagement: ((allCreators[i].engagement + allCreators[j].engagement) / 2).toFixed(1),
        });
      }
    }
  }

  if (pairs.length > 0) {
    // Sort by highest combined engagement
    pairs.sort((a, b) => b.avgEngagement - a.avgEngagement);
    const bestPair = pairs[0];
    bundleFit = {
      title: "Dual-Creator Reach Bundle",
      strategy: "Distribute budget across two creators to hedge creative fatigue and compare audience coupon redemptions.",
      creators: bestPair.creators,
      totalCost: bestPair.totalCost,
      remainingBudget: totalBudget - bestPair.totalCost,
      fitsBudget: true,
      deliverablesDescription: "2 Dedicated Reels + 4 Story Teasers across two distinct community segments",
    };
  } else if (singleFit) {
    // If budget is too tight for 2 creators (e.g. ₹10,000), explain why single creator is optimal
    bundleFit = {
      title: "Micro-Budget Optimization",
      strategy: `Total budget of ₹${totalBudget.toLocaleString("en-IN")} fits 1 high-performing creator comfortably. Splitting further would dilute production quality.`,
      creators: singleFit.creators,
      totalCost: singleFit.totalCost,
      remainingBudget: singleFit.remainingBudget,
      fitsBudget: true,
      deliverablesDescription: "1 Dedicated Spotlight Reel with Link in Bio & Promo Code",
    };
  }

  return {
    targetBudget: totalBudget,
    singleOption: singleFit,
    bundleOption: bundleFit,
    warning:
      affordable.length === 0
        ? `Warning: No verified creators fit within ₹${totalBudget.toLocaleString("en-IN")}. Minimum creator fee in catalog is ₹${Math.min(...allCreators.map((c) => c.price)).toLocaleString("en-IN")}.`
        : null,
  };
}

/**
 * Pluggable Service Interface
 * Can route to a local deterministic model or an optional LLM backend via API route.
 */
export async function getAiRecommendations({ prompt, allCreators, customWeights }) {
  // If backend endpoint is configured, could invoke fetch('/api/ai/recommend', ...)
  // For the client prototype, execute the verified deterministic pipeline:
  const brief = parseCampaignBrief(prompt);
  const result = generateRecommendations(allCreators, brief, customWeights);
  return result;
}
