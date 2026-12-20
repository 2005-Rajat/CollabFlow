import { users as userData } from "../users.js";
import { campaigns as campaignData } from "../campaigns.js";
import { influencers as creatorData } from "../influencers.js";
import { deliverables as deliverableData } from "../deliverables.js";
import { coupons as couponData } from "../coupons.js";
import { notifications as notificationData } from "../notifications.js";
import { COLLABORATION_STATUS, CAMPAIGN_STATUS, DELIVERABLE_STATUS, PAYOUT_STATUS, USER_STATUS } from "./statuses.js";

export const initialCollaborationRequests = [
  { id: 1, campaignId: 1, campaignName: "Summer Streetwear 2026", influencerId: 1, influencerName: "CarryMinati (Ajey Nagar)", influencerUsername: "@carryminati", influencerAvatar: "/images/creators/carryminati.png", proposedFee: 18000, deliverableType: "Instagram Reel", message: "Hey Carry! We loved your reaction content and would love to partner with you for our Summer Streetwear launch.", status: "Accepted", createdAt: "2026-08-02" },
  { id: 2, campaignId: 1, campaignName: "Summer Streetwear 2026", influencerId: 6, influencerName: "Ashish Chanchlani", influencerUsername: "@ashishchanchlani", influencerAvatar: "/images/creators/ashishchanchlani.jpg", proposedFee: 20000, deliverableType: "Instagram Post", message: "Hi Ashish, Urban Style Co. would like to collaborate on our upcoming carousel and reel campaign.", status: "Accepted", createdAt: "2026-08-03" },
  { id: 3, campaignId: 2, campaignName: "Glow Naturally", influencerId: 2, influencerName: "Bhuvan Bam (BB Ki Vines)", influencerUsername: "@bhuvan.bam22", influencerAvatar: "/images/creators/bhuvanbam.png", proposedFee: 15000, deliverableType: "Instagram Reel", message: "Hello Bhuvan, we're launching our dermat-tested vitamin C serum and would be honored to feature your authentic routine.", status: "Accepted", createdAt: "2026-08-14" },
  { id: 4, campaignId: 2, campaignName: "Glow Naturally", influencerId: 8, influencerName: "Technical Guruji (Gaurav Chaudhary)", influencerUsername: "@technicalguruji", influencerAvatar: "/images/creators/technicalguruji.png", proposedFee: 9000, deliverableType: "Instagram Story", message: "Hi Gaurav, love your clean lifestyle posts. We'd love to send our organic skincare range for a 4-story unboxing.", status: "Pending", createdAt: "2026-08-16" },
  { id: 5, campaignId: 1, campaignName: "Summer Streetwear 2026", influencerId: 9, influencerName: "Komal Pandey", influencerUsername: "@komalpandeyofficial", influencerAvatar: "/images/creators/komalpandey.png", proposedFee: 25000, deliverableType: "Instagram Reel", message: "Hey Komal! Your styling aesthetic is iconic. Let's do an exclusive summer lookbook.", status: "Accepted", createdAt: "2026-08-18" },
  { id: 6, campaignId: 2, campaignName: "Glow Naturally", influencerId: 10, influencerName: "Prajakta Koli (MostlySane)", influencerUsername: "@mostlysane", influencerAvatar: "/images/creators/prajaktakoli.png", proposedFee: 22000, deliverableType: "Instagram Story", message: "Hi Prajakta! We'd love to sponsor your upcoming morning routine vlog with our Glow range.", status: "Pending", createdAt: "2026-08-20" },
];

const campaignStatus = { Active: CAMPAIGN_STATUS.ACTIVE, Completed: CAMPAIGN_STATUS.COMPLETED, Draft: CAMPAIGN_STATUS.DRAFT, "In Review": CAMPAIGN_STATUS.IN_REVIEW, Archived: CAMPAIGN_STATUS.ARCHIVED };
const collaborationStatus = { Pending: COLLABORATION_STATUS.INVITED, Accepted: COLLABORATION_STATUS.IN_PROGRESS, Declined: COLLABORATION_STATUS.DECLINED };
const deliverableStatus = {
  "Not Started": DELIVERABLE_STATUS.NOT_STARTED,
  "In Progress": DELIVERABLE_STATUS.NOT_STARTED,
  Submitted: DELIVERABLE_STATUS.SUBMITTED,
  "Pending Review": DELIVERABLE_STATUS.SUBMITTED,
  "Revision Required": DELIVERABLE_STATUS.CHANGES_REQUESTED,
  Approved: DELIVERABLE_STATUS.APPROVED,
  Rejected: DELIVERABLE_STATUS.REJECTED,
};

const uniqueBrands = [...new Set(campaignData.map((campaign) => campaign.brand))];

export function createSeedState() {
  const safeUsers = userData.map(({ password, ...user }) => ({ ...user, status: USER_STATUS.ACTIVE }));
  const sampleCreatorUsers = creatorData
    .filter((creator) => !safeUsers.some((user) => user.role === "influencer" && user.username === creator.username))
    .map((creator) => ({ id: 1000 + creator.id, name: creator.name, email: `${creator.username.replace(/^@/, "")}@sample.invalid`, username: creator.username, role: "influencer", avatar: creator.avatar, status: USER_STATUS.ACTIVE, isSample: true }));
  const users = [...safeUsers, ...sampleCreatorUsers];
  const brands = uniqueBrands.map((name, index) => ({
    id: index + 1,
    userId: users.find((user) => user.role === "brand")?.id ?? null,
    name,
    website: "",
    industry: "",
    isSample: true,
  }));
  const creators = creatorData.map((creator) => ({
    ...creator,
    userId: users.find((user) => user.role === "influencer" && user.username === creator.username)?.id ?? null,
    niche: creator.category,
    rateCard: { defaultFee: creator.price, estimatedFeeRange: creator.estimatedFeeRange },
  }));
  const campaigns = campaignData.map((campaign) => ({
    ...campaign,
    brandId: brands.find((brand) => brand.name === campaign.brand)?.id ?? brands[0]?.id,
    status: campaignStatus[campaign.status] ?? CAMPAIGN_STATUS.DRAFT,
    requirements: [],
    isSample: true,
  }));
  const collaborations = initialCollaborationRequests.map((request) => ({
    ...request,
    creatorId: request.influencerId,
    fee: request.proposedFee,
    status: collaborationStatus[request.status] ?? COLLABORATION_STATUS.INVITED,
    isSample: true,
  }));

  // Preserve campaign roster links even where the old request list had no matching row.
  campaigns.forEach((campaign) => {
    (campaign.participatingInfluencerIds ?? []).forEach((creatorId) => {
      if (!collaborations.some((item) => item.campaignId === campaign.id && item.creatorId === creatorId)) {
        const creator = creators.find((item) => item.id === creatorId);
        if (creator) collaborations.push({
          id: 100 + collaborations.length,
          campaignId: campaign.id,
          campaignName: campaign.name,
          creatorId,
          influencerId: creatorId,
          influencerName: creator.name,
          influencerUsername: creator.username,
          influencerAvatar: creator.avatar,
          fee: creator.price,
          proposedFee: creator.price,
          deliverableType: "Instagram Reel",
          message: "Sample collaboration from the existing campaign roster.",
          status: COLLABORATION_STATUS.IN_PROGRESS,
          createdAt: campaign.startDate,
          isSample: true,
        });
      }
    });
  });

  const deliverables = deliverableData.map((item) => ({
    ...item,
    collaborationId: collaborations.find((collab) => collab.campaignId === item.campaignId && collab.creatorId === item.influencerId)?.id ?? null,
    status: deliverableStatus[item.status] ?? DELIVERABLE_STATUS.NOT_STARTED,
    versions: item.contentUrl ? [{ id: `${item.id}-v1`, url: item.contentUrl, notes: item.feedback ?? "", createdAt: item.submittedDate ?? item.dueDate }] : [],
    comments: [],
    isSample: true,
  }));
  const coupons = couponData.map((coupon) => ({
    ...coupon,
    collaborationId: collaborations.find((collab) => collab.campaignId === coupon.campaignId && collab.creatorId === coupon.influencerId)?.id ?? null,
    isSample: true,
    simulated: true,
  }));
  const notifications = notificationData.map((item) => ({
    ...item,
    recipientUserId: users.find((user) => user.role === "brand")?.id ?? null,
    actorUserId: null,
    targetType: item.type === "deliverable" ? "deliverable" : item.type === "request" ? "collaboration" : "campaign",
    targetId: null,
    readAt: item.unread ? null : item.time,
    createdAt: item.time,
    isSample: true,
  }));
  const payouts = deliverables
    .filter((item) => item.status === DELIVERABLE_STATUS.APPROVED)
    .map((item, index) => ({ id: index + 1, collaborationId: item.collaborationId, creatorId: item.influencerId, amount: item.payment, status: PAYOUT_STATUS.PENDING, dueDate: item.submittedDate ?? item.dueDate, paidAt: null, simulated: true, isSample: true }));

  return {
    schemaVersion: 1,
    users,
    brands,
    creators,
    campaigns,
    collaborations,
    deliverables,
    notifications,
    coupons,
    orders: [],
    payouts,
    activityLog: [],
    shortlist: [2, 4],
    currentActorId: users.find((user) => user.role === "brand")?.id ?? null,
  };
}

export const seedCampaignStatusAdapter = campaignStatus;
export const seedDeliverableStatusAdapter = deliverableStatus;
