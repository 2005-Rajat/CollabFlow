import { createSeedState } from "../data/seed/index.js";
import { CAMPAIGN_STATUS, COLLABORATION_STATUS, DELIVERABLE_STATUS, PAYOUT_STATUS, USER_STATUS } from "../data/seed/statuses.js";

export const STORE_STORAGE_KEY = "collabflow-store:v4";
export const STORE_SCHEMA_VERSION = 4;

const nextId = (items = []) => items.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;
const today = () => new Date().toISOString().slice(0, 10);
const assert = (condition, message) => { if (!condition) throw new Error(message); };

export function validateAction(state, type, payload = {}) {
  const actor = state.users.find((item) => item.id === Number(payload.actorUserId ?? state.currentActorId));
  const requireRole = (...roles) => assert(actor && roles.includes(actor.role), `This action is available to ${roles.join(" or ")} accounts.`);
  switch (type) {
    case "campaign/create":
      requireRole("brand", "admin");
      assert(payload.name?.trim(), "Add a campaign name.");
      assert(Number(payload.budget) > 0, "Campaign budget must be greater than zero.");
      assert(payload.startDate && payload.endDate && payload.startDate <= payload.endDate, "Add valid campaign dates.");
      if (payload.status !== undefined) assert(Object.values(CAMPAIGN_STATUS).includes(payload.status), "Choose a valid campaign status.");
      break;
    case "campaign/update":
      requireRole("brand", "admin");
      assert(state.campaigns.some((item) => item.id === Number(payload.id)), "Campaign not found.");
      if (payload.updates?.budget !== undefined) assert(Number(payload.updates.budget) >= 0, "Budget cannot be negative.");
      if (payload.updates?.status !== undefined) {
        assert(Object.values(CAMPAIGN_STATUS).includes(payload.updates.status), "Choose a valid campaign status.");
        const current = state.campaigns.find((item) => item.id === Number(payload.id))?.status;
        const transitions = { draft: ["active", "archived"], active: ["in_review", "archived"], in_review: ["active", "completed", "archived"], completed: ["archived"], archived: [] };
        assert(current === payload.updates.status || transitions[current]?.includes(payload.updates.status), `Campaign cannot move from ${current} to ${payload.updates.status}.`);
      }
      break;
    case "campaign/status":
      requireRole("brand", "admin");
      assert(state.campaigns.some((item) => item.id === Number(payload.id)), "Campaign not found.");
      assert(Object.values(CAMPAIGN_STATUS).includes(payload.status), "Choose a valid campaign status.");
      {
        const current = state.campaigns.find((item) => item.id === Number(payload.id))?.status;
        const transitions = { draft: ["active", "archived"], active: ["in_review", "archived"], in_review: ["active", "completed", "archived"], completed: ["archived"], archived: [] };
        assert(current === payload.status || transitions[current]?.includes(payload.status), `Campaign cannot move from ${current} to ${payload.status}.`);
      }
      break;
    case "creator/update":
      requireRole("influencer", "admin");
      assert(state.creators.some((item) => item.id === Number(payload.id)), "Creator not found.");
      assert(!payload.updates?.followers || Number(payload.updates.followers) >= 0, "Followers cannot be negative.");
      if (actor?.role === "influencer") assert(state.creators.some((item) => item.id === Number(payload.id) && item.userId === actor.id), "You can only update your own creator profile.");
      break;
    case "brand/update":
      requireRole("brand", "admin");
      assert(state.brands.some((item) => item.id === Number(payload.id)), "Brand not found.");
      break;
    case "user/update":
      requireRole("admin");
      assert(state.users.some((item) => item.id === Number(payload.id)), "User not found.");
      break;
    case "collaboration/status":
      requireRole("brand", "influencer", "admin");
      assert(state.collaborations.some((item) => item.id === Number(payload.id)), "Collaboration not found.");
      assert(Object.values(COLLABORATION_STATUS).includes(payload.status), "Choose a valid collaboration status.");
      {
        const current = state.collaborations.find((item) => item.id === Number(payload.id))?.status;
        const transitions = { invited: ["accepted", "declined", "cancelled"], accepted: ["in_progress", "cancelled"], in_progress: ["completed", "cancelled"], declined: [], completed: [], cancelled: [] };
        assert(current === payload.status || transitions[current]?.includes(payload.status), `Collaboration cannot move from ${current} to ${payload.status}.`);
      }
      break;
    case "collaboration/invite": {
      requireRole("brand", "admin");
      assert(state.campaigns.some((item) => item.id === Number(payload.campaignId)), "Choose an existing campaign.");
      assert(state.creators.some((item) => item.id === Number(payload.creatorId)), "Choose an existing creator.");
      assert(Number(payload.fee) > 0, "Offer fee must be greater than zero.");
      assert(!state.collaborations.some((item) => item.campaignId === Number(payload.campaignId) && item.creatorId === Number(payload.creatorId) && ![COLLABORATION_STATUS.DECLINED, COLLABORATION_STATUS.CANCELLED].includes(item.status)), "This creator already has an active collaboration for this campaign.");
      break;
    }
    case "collaboration/respond": {
      requireRole("influencer", "admin");
      const invite = state.collaborations.find((item) => item.id === Number(payload.id));
      assert(invite && invite.status === COLLABORATION_STATUS.INVITED, "This invitation is no longer available.");
      if (actor?.role === "influencer") assert(invite.creatorId === state.creators.find((item) => item.userId === actor.id)?.id, "You can only respond to your own invitations.");
      assert([COLLABORATION_STATUS.ACCEPTED, COLLABORATION_STATUS.DECLINED].includes(payload.status), "Choose accept or decline.");
      break;
    }
    case "deliverable/submit": {
      requireRole("influencer", "admin");
      const item = state.deliverables.find((entry) => entry.id === Number(payload.id));
      assert(item, "Deliverable not found.");
      if (actor?.role === "influencer") assert(item.influencerId === state.creators.find((entry) => entry.userId === actor.id)?.id, "You can only submit your own deliverables.");
      assert([DELIVERABLE_STATUS.NOT_STARTED, DELIVERABLE_STATUS.CHANGES_REQUESTED].includes(item.status), "This deliverable cannot be submitted in its current status.");
      assert(/^https?:\/\//i.test(payload.contentUrl?.trim() ?? ""), "Enter a valid http or https content link.");
      break;
    }
    case "deliverable/review": {
      requireRole("brand", "admin");
      const item = state.deliverables.find((entry) => entry.id === Number(payload.id));
      assert(item, "Deliverable not found.");
      assert([DELIVERABLE_STATUS.SUBMITTED, DELIVERABLE_STATUS.RESUBMITTED].includes(item.status), "Only submitted deliverables can be reviewed.");
      assert(["approve", "request_changes", "reject"].includes(payload.decision), "Choose a valid review decision.");
      if (payload.decision !== "approve") assert(payload.reason?.trim(), "Add a reason for this review decision.");
      break;
    }
    case "deliverable/comment":
      requireRole("brand", "influencer", "admin");
      assert(state.deliverables.some((item) => item.id === Number(payload.id)), "Deliverable not found.");
      assert(payload.body?.trim(), "Comment cannot be empty.");
      break;
    case "notification/read":
      assert(state.notifications.some((item) => item.id === Number(payload.id) && item.recipientUserId === Number(payload.actorUserId)), "Notification not found for this user.");
      break;
    case "user/status":
      requireRole("admin");
      assert(state.users.some((item) => item.id === Number(payload.id)), "User not found.");
      assert(Object.values(USER_STATUS).includes(payload.status), "Choose a valid user status.");
      break;
    case "coupon/order":
      requireRole("brand", "admin");
      assert(state.coupons.some((item) => item.code === payload.code), "Coupon not found.");
      assert(Number(payload.amount) > 0, "Order amount must be greater than zero.");
      break;
    case "shortlist/toggle":
      requireRole("brand");
      assert(state.creators.some((item) => item.id === Number(payload.creatorId)), "Creator not found.");
      break;
    case "notification/readAll":
    case "store/reset":
    case "notification/add":
      break;
    default:
      throw new Error(`Unknown store action: ${type}`);
  }
}

export function makeActionEnvelope(state, type, payload = {}, actorUserId = null) {
  actorUserId = actorUserId ?? state.currentActorId;
  payload = { ...payload, actorUserId: payload.actorUserId ?? actorUserId };
  validateAction(state, type, payload);
  const actor = state.users.find((item) => item.id === Number(actorUserId)) ?? null;
  const now = new Date().toISOString();
  const envelope = { type, payload, actorUserId: actor?.id ?? null, createdAt: now, activityId: `activity-${Date.now()}-${Math.random().toString(36).slice(2, 7)}` };
  const brandUserId = state.users.find((item) => item.role === "brand")?.id ?? null;
  const adminUserId = state.users.find((item) => item.role === "admin")?.id ?? null;
  const creatorForCollab = (collab) => state.creators.find((item) => item.id === collab?.creatorId);
  let recipientUserId = null;
  let title = "";
  let message = "";
  let targetType = "";
  let targetId = null;
  let activity = "";
  switch (type) {
    case "campaign/create":
      recipientUserId = adminUserId; title = "Campaign created"; message = `A sample campaign, ${payload.name}, was created.`; targetType = "campaign"; targetId = nextId(state.campaigns); activity = "created a campaign"; break;
    case "campaign/update":
    case "campaign/status":
      recipientUserId = adminUserId; title = "Campaign updated"; message = "A campaign was updated."; targetType = "campaign"; targetId = Number(payload.id); activity = "updated a campaign"; break;
    case "collaboration/invite": {
      const campaign = state.campaigns.find((item) => item.id === Number(payload.campaignId));
      const creator = state.creators.find((item) => item.id === Number(payload.creatorId));
      recipientUserId = creator?.userId ?? null; title = "New campaign invitation"; message = `You were invited to ${campaign?.name ?? "a campaign"}.`; targetType = "collaboration"; targetId = nextId(state.collaborations); activity = "invited a creator"; break;
    }
    case "collaboration/respond": {
      const collab = state.collaborations.find((item) => item.id === Number(payload.id));
      recipientUserId = brandUserId; title = payload.status === COLLABORATION_STATUS.ACCEPTED ? "Invitation accepted" : "Invitation declined"; message = `${creatorForCollab(collab)?.name ?? "A creator"} ${payload.status === COLLABORATION_STATUS.ACCEPTED ? "accepted" : "declined"} the campaign invitation.`; targetType = "collaboration"; targetId = collab?.id ?? null; activity = "responded to a campaign invitation"; break;
    }
    case "deliverable/submit": {
      const item = state.deliverables.find((entry) => entry.id === Number(payload.id));
      recipientUserId = brandUserId; title = "Deliverable submitted"; message = `${item?.influencer ?? "A creator"} submitted ${item?.title ?? "a deliverable"}.`; targetType = "deliverable"; targetId = item?.id ?? null; activity = "submitted a deliverable"; break;
    }
    case "deliverable/review": {
      const item = state.deliverables.find((entry) => entry.id === Number(payload.id));
      const collab = state.collaborations.find((entry) => entry.id === item?.collaborationId);
      recipientUserId = creatorForCollab(collab)?.userId ?? null; title = payload.decision === "approve" ? "Deliverable approved" : payload.decision === "reject" ? "Deliverable rejected" : "Changes requested"; message = `${item?.title ?? "Your deliverable"}: ${payload.reason || "Approved for release."}`; targetType = "deliverable"; targetId = item?.id ?? null; activity = `reviewed a deliverable (${payload.decision})`; break;
    }
    case "deliverable/comment": {
      const item = state.deliverables.find((entry) => entry.id === Number(payload.id));
      const collab = state.collaborations.find((entry) => entry.id === item?.collaborationId);
      recipientUserId = actor?.role === "influencer" ? brandUserId : creatorForCollab(collab)?.userId ?? null; title = "New deliverable comment"; message = `${actor?.name ?? "A collaborator"} commented on ${item?.title ?? "a deliverable"}.`; targetType = "deliverable"; targetId = item?.id ?? null; activity = "commented on a deliverable"; break;
    }
    case "user/status":
      recipientUserId = Number(payload.id); title = payload.status === USER_STATUS.SUSPENDED ? "Account suspended" : "Account reactivated"; message = "Your sample account status was updated by an administrator."; targetType = "user"; targetId = Number(payload.id); activity = "changed a user status"; break;
    case "coupon/order": {
      const coupon = state.coupons.find((item) => item.code === payload.code);
      const creator = state.creators.find((item) => item.id === coupon?.influencerId);
      recipientUserId = actor?.role === "brand" ? creator?.userId ?? null : brandUserId; title = "Simulated coupon order"; message = `A simulated ₹${Number(payload.amount).toLocaleString("en-IN")} order used ${payload.code}.`; targetType = "coupon"; targetId = coupon?.id ?? null; activity = "recorded a simulated coupon order"; break;
    }
    case "shortlist/toggle":
      recipientUserId = brandUserId; title = "Creator shortlist updated"; message = "Your creator shortlist changed."; targetType = "creator"; targetId = Number(payload.creatorId); activity = "updated the creator shortlist"; break;
    case "notification/add":
      recipientUserId = Number(payload.recipientUserId); title = payload.title; message = payload.message; targetType = payload.targetType ?? ""; targetId = payload.targetId ?? null; activity = "created a notification"; break;
    case "store/reset":
      activity = "reset the sample data"; break;
    default:
      break;
    case "creator/update":
      recipientUserId = state.users.find((item) => item.role === "admin")?.id ?? null; title = "Creator profile updated"; message = "A sample creator profile was updated."; targetType = "creator"; targetId = Number(payload.id); activity = "updated a creator profile"; break;
    case "brand/update":
      recipientUserId = state.users.find((item) => item.role === "admin")?.id ?? null; title = "Brand profile updated"; message = "A sample brand profile was updated."; targetType = "brand"; targetId = Number(payload.id); activity = "updated a brand profile"; break;
    case "user/update":
      recipientUserId = Number(payload.id); title = "Profile updated"; message = "Your sample user profile was updated."; targetType = "user"; targetId = Number(payload.id); activity = "updated a user profile"; break;
    case "collaboration/status": {
      const item = state.collaborations.find((entry) => entry.id === Number(payload.id));
      const creator = creatorForCollab(item);
      recipientUserId = actor?.role === "influencer" ? brandUserId : creator?.userId ?? null; title = "Collaboration updated"; message = "A collaboration status changed."; targetType = "collaboration"; targetId = Number(payload.id); activity = "updated a collaboration status"; break;
    }
  }
  if (type === "notification/read" || type === "notification/readAll") activity = type === "notification/read" ? "read a notification" : "read all notifications";
  envelope.notification = recipientUserId && recipientUserId !== actor?.id
    ? { id: `notification-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, recipientUserId, actorUserId: actor?.id ?? null, type: targetType || "general", title, message, targetType, targetId, readAt: null, createdAt: now, isSample: true }
    : null;
  envelope.activity = activity ? { id: envelope.activityId, actorUserId: actor?.id ?? null, actorName: actor?.name ?? "System", action: activity, targetType, targetId, createdAt: now } : null;
  return envelope;
}

export function appReducer(state, action) {
  if (action.type === "session/setActor") return { ...state, currentActorId: action.actorUserId ?? null };
  if (action.type === "store/reset") {
    const reset = createSeedState();
    return { ...reset, currentActorId: action.actorUserId ?? state.currentActorId, activityLog: action.activity ? [action.activity] : [] };
  }
  const { type, payload = {}, notification, activity, createdAt } = action;
  let next = state;
  switch (type) {
    case "campaign/create": {
      const brand = state.brands.find((item) => item.id === Number(payload.brandId)) ?? state.brands.find((item) => item.name === payload.brand) ?? state.brands[0];
      const item = { ...payload, id: nextId(state.campaigns), brandId: brand?.id ?? null, brand: payload.brand || brand?.name || "Sample Brand", status: payload.status ?? CAMPAIGN_STATUS.ACTIVE, spent: 0, participatingInfluencerIds: [], influencersCount: 0, deliverablesTotal: 0, deliverablesCompleted: 0, deliverablesPending: 0, isSample: true };
      next = { ...state, campaigns: [item, ...state.campaigns] };
      break;
    }
    case "campaign/update":
      next = { ...state, campaigns: state.campaigns.map((item) => item.id === Number(payload.id) ? { ...item, ...payload.updates, updatedAt: createdAt } : item) };
      break;
    case "campaign/status":
      next = { ...state, campaigns: state.campaigns.map((item) => item.id === Number(payload.id) ? { ...item, status: payload.status, updatedAt: createdAt } : item) };
      break;
    case "creator/update":
      next = { ...state, creators: state.creators.map((item) => item.id === Number(payload.id) ? { ...item, ...payload.updates, updatedAt: createdAt } : item) };
      break;
    case "brand/update":
      next = { ...state, brands: state.brands.map((item) => item.id === Number(payload.id) ? { ...item, ...payload.updates, updatedAt: createdAt } : item) };
      break;
    case "user/update":
      next = { ...state, users: state.users.map((item) => item.id === Number(payload.id) ? { ...item, ...payload.updates, updatedAt: createdAt } : item) };
      break;
    case "collaboration/status":
      next = { ...state, collaborations: state.collaborations.map((item) => item.id === Number(payload.id) ? { ...item, status: payload.status, updatedAt: createdAt } : item) };
      break;
    case "collaboration/invite": {
      const campaign = state.campaigns.find((item) => item.id === Number(payload.campaignId));
      const creator = state.creators.find((item) => item.id === Number(payload.creatorId));
      const item = { id: nextId(state.collaborations), campaignId: campaign.id, campaignName: campaign.name, creatorId: creator.id, influencerId: creator.id, influencerName: creator.name, influencerUsername: creator.username, influencerAvatar: creator.avatar, fee: Number(payload.fee), proposedFee: Number(payload.fee), deliverableType: payload.deliverableType || "Instagram Reel", message: payload.message?.trim() || "We'd love to work with you on this campaign.", status: COLLABORATION_STATUS.INVITED, createdAt: today(), isSample: true };
      next = { ...state, collaborations: [item, ...state.collaborations] };
      break;
    }
    case "collaboration/respond": {
      const current = state.collaborations.find((item) => item.id === Number(payload.id));
      const nextStatus = payload.status === COLLABORATION_STATUS.ACCEPTED ? COLLABORATION_STATUS.IN_PROGRESS : payload.status;
      const updated = { ...current, status: nextStatus, responseNote: payload.note?.trim() ?? "", updatedAt: createdAt };
      next = { ...state, collaborations: state.collaborations.map((item) => item.id === current.id ? updated : item) };
      if (nextStatus === COLLABORATION_STATUS.IN_PROGRESS) {
        const creator = state.creators.find((item) => item.id === current.creatorId);
        const campaign = state.campaigns.find((item) => item.id === current.campaignId);
        const deliverable = { id: nextId(state.deliverables), collaborationId: current.id, campaignId: current.campaignId, campaign: campaign?.name ?? current.campaignName, influencerId: current.creatorId, influencer: creator?.name ?? current.influencerName, influencerUsername: creator?.username ?? current.influencerUsername, influencerAvatar: creator?.avatar ?? current.influencerAvatar, type: current.deliverableType, title: `${campaign?.name ?? current.campaignName} - Sponsored Post`, requirements: "Feature the product and mention the campaign coupon code.", contentUrl: "", dueDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10), submittedDate: null, status: DELIVERABLE_STATUS.NOT_STARTED, payment: current.fee, feedback: null, versions: [], comments: [], isSample: true };
        const firstName = (creator?.name ?? current.influencerName).split(" ")[0].toUpperCase().replace(/[^A-Z0-9]/g, "");
        const code = `${firstName}10`;
        const coupon = { id: nextId(state.coupons), collaborationId: current.id, code, influencerId: current.creatorId, influencer: creator?.name ?? current.influencerName, campaignId: current.campaignId, campaign: campaign?.name ?? current.campaignName, discount: "10% OFF", discountPercentage: 10, clicks: 0, uses: 0, avgOrderValue: 1200, revenue: 0, commissionRate: 8, influencerEarnings: 0, status: "Active", createdAt: today(), simulated: true, isSample: true };
        next = { ...next, deliverables: [deliverable, ...state.deliverables], coupons: [coupon, ...state.coupons], campaigns: state.campaigns.map((item) => item.id === campaign?.id ? { ...item, spent: (item.spent || 0) + current.fee, influencersCount: (item.influencersCount || 0) + 1, deliverablesTotal: (item.deliverablesTotal || 0) + 1, deliverablesPending: (item.deliverablesPending || 0) + 1, participatingInfluencerIds: [...new Set([...(item.participatingInfluencerIds || []), current.creatorId])] } : item) };
      }
      break;
    }
    case "deliverable/submit": {
      const current = state.deliverables.find((item) => item.id === Number(payload.id));
      const status = current.status === DELIVERABLE_STATUS.CHANGES_REQUESTED ? DELIVERABLE_STATUS.RESUBMITTED : DELIVERABLE_STATUS.SUBMITTED;
      const version = { id: `v${(current.versions?.length ?? 0) + 1}`, url: payload.contentUrl.trim(), notes: payload.notes?.trim() ?? "", createdAt };
      next = { ...state, deliverables: state.deliverables.map((item) => item.id === current.id ? { ...item, contentUrl: version.url, submittedDate: today(), status, feedback: version.notes || item.feedback, versions: [...(item.versions ?? []), version] } : item) };
      break;
    }
    case "deliverable/review": {
      const current = state.deliverables.find((item) => item.id === Number(payload.id));
      const status = payload.decision === "approve" ? DELIVERABLE_STATUS.APPROVED : payload.decision === "reject" ? DELIVERABLE_STATUS.REJECTED : DELIVERABLE_STATUS.CHANGES_REQUESTED;
      next = { ...state, deliverables: state.deliverables.map((item) => item.id === current.id ? { ...item, status, feedback: payload.reason?.trim() || "Approved for release.", reviewedAt: createdAt } : item) };
      if (status === DELIVERABLE_STATUS.APPROVED && !state.payouts.some((item) => item.collaborationId === current.collaborationId && item.amount === current.payment)) {
        const payout = { id: nextId(state.payouts), collaborationId: current.collaborationId, creatorId: current.influencerId, amount: current.payment, status: PAYOUT_STATUS.PENDING, dueDate: today(), paidAt: null, simulated: true, isSample: true };
        next = { ...next, payouts: [payout, ...state.payouts] };
      }
      break;
    }
    case "deliverable/comment": {
      const comment = { id: `comment-${Date.now()}`, authorUserId: action.actorUserId, body: payload.body.trim(), createdAt };
      next = { ...state, deliverables: state.deliverables.map((item) => item.id === Number(payload.id) ? { ...item, comments: [...(item.comments ?? []), comment] } : item) };
      break;
    }
    case "notification/add":
      next = state;
      break;
    case "notification/read":
      next = { ...state, notifications: state.notifications.map((item) => item.id === Number(payload.id) ? { ...item, readAt: createdAt, unread: false } : item) };
      break;
    case "notification/readAll":
      next = { ...state, notifications: state.notifications.map((item) => item.recipientUserId === Number(action.actorUserId) && !item.readAt ? { ...item, readAt: createdAt, unread: false } : item) };
      break;
    case "user/status":
      next = { ...state, users: state.users.map((item) => item.id === Number(payload.id) ? { ...item, status: payload.status, updatedAt: createdAt } : item) };
      break;
    case "coupon/order": {
      const coupon = state.coupons.find((item) => item.code === payload.code);
      const amount = Number(payload.amount);
      const order = { id: nextId(state.orders), couponId: coupon.id, amount, createdAt, simulated: true, isSample: true };
      next = { ...state, orders: [order, ...state.orders], coupons: state.coupons.map((item) => item.id === coupon.id ? { ...item, uses: (item.uses || 0) + 1, clicks: (item.clicks || 0) + 3, revenue: (item.revenue || 0) + amount, influencerEarnings: (item.influencerEarnings || 0) + Math.round(amount * ((item.commissionRate || 8) / 100)) } : item) };
      break;
    }
    case "shortlist/toggle": {
      const id = Number(payload.creatorId);
      next = { ...state, shortlist: state.shortlist.includes(id) ? state.shortlist.filter((item) => item !== id) : [...state.shortlist, id] };
      break;
    }
    default:
      break;
  }
  if (notification) next = { ...next, notifications: [notification, ...next.notifications] };
  if (activity) next = { ...next, activityLog: [activity, ...next.activityLog] };
  return next;
}

export function migrateStoredState(storage = globalThis.localStorage) {
  const seed = createSeedState();
  if (!storage) return seed;
  try {
        const current = storage.getItem(STORE_STORAGE_KEY) || storage.getItem("collabflow-store:v2");
    if (current) {
      const parsed = JSON.parse(current);
      if (Array.isArray(parsed?.campaigns)) {
        const seedMap = new Map(seed.creators.map((c) => [c.id, c]));
        (parsed.creators || []).forEach((c) => {
          if (!seedMap.has(c.id)) {
            seedMap.set(c.id, c);
          } else {
            // Ensure fresh avatar from seed is always used
            const seedC = seedMap.get(c.id);
            seedMap.set(c.id, { ...c, avatar: seedC.avatar });
          }
        });
        const creatorMap = new Map(Array.from(seedMap.values()).map((c) => [c.id, c]));
        const updatedCollaborations = (parsed.collaborations || seed.collaborations).map((item) => {
          const c = creatorMap.get(item.creatorId ?? item.influencerId);
          return c ? { ...item, influencerName: c.name, influencerUsername: c.username, influencerAvatar: c.avatar } : item;
        });
        const updatedDeliverables = (parsed.deliverables || seed.deliverables).map((item) => {
          const c = creatorMap.get(item.influencerId ?? item.creatorId);
          return c ? { ...item, influencer: c.name, influencerUsername: c.username, influencerAvatar: c.avatar } : item;
        });
        return {
          ...seed,
          ...parsed,
          schemaVersion: STORE_SCHEMA_VERSION,
          creators: Array.from(seedMap.values()),
          collaborations: updatedCollaborations,
          deliverables: updatedDeliverables,
        };
      }
    }
    // One-time import from the previous independent localStorage collections.
    const read = (key, fallback) => {
      try { const value = storage.getItem(key); return value ? JSON.parse(value) : fallback; } catch { return fallback; }
    };
    const legacyCampaigns = read("collabflow_campaigns", null);
    const legacyCreators = read("collabflow_influencers", null);
    const legacyDeliverables = read("collabflow_deliverables", null);
    const legacyCoupons = read("collabflow_coupons", null);
    const legacyNotifications = read("collabflow_notifications", null);
    const legacyRequests = read("collabflow_collab_requests", null);
    const legacyShortlist = read("collabflow_shortlist", null);
    const hadLegacyData = [legacyCampaigns, legacyCreators, legacyDeliverables, legacyCoupons, legacyNotifications, legacyRequests, legacyShortlist].some(Boolean);
    if (!hadLegacyData) return seed;
    const statusCampaign = { Active: "active", Draft: "draft", Completed: "completed", "In Review": "in_review", Archived: "archived" };
    const statusDeliverable = { "Not Started": "not_started", "In Progress": "not_started", Submitted: "submitted", "Pending Review": "submitted", "Revision Required": "changes_requested", Approved: "approved", Rejected: "rejected" };
    const campaigns = (legacyCampaigns ?? seed.campaigns).map((item) => ({ ...item, status: statusCampaign[item.status] ?? item.status ?? "draft", brandId: item.brandId ?? seed.brands.find((brand) => brand.name === item.brand)?.id ?? seed.brands[0]?.id, requirements: item.requirements ?? [] }));
    const creators = (legacyCreators ?? seed.creators).map((item) => ({ ...item, userId: item.userId ?? seed.creators.find((creator) => creator.id === item.id)?.userId ?? null, niche: item.niche ?? item.category, rateCard: item.rateCard ?? { defaultFee: item.price, estimatedFeeRange: item.estimatedFeeRange } }));
    const collaborations = (legacyRequests ?? seed.collaborations).map((item) => ({ ...item, creatorId: item.creatorId ?? item.influencerId, fee: item.fee ?? item.proposedFee, status: ({ Pending: "invited", Accepted: "in_progress", Declined: "declined" })[item.status] ?? item.status ?? "invited" }));
    const deliverables = (legacyDeliverables ?? seed.deliverables).map((item) => ({ ...item, status: statusDeliverable[item.status] ?? item.status ?? "not_started", versions: item.versions ?? (item.contentUrl ? [{ id: `${item.id}-v1`, url: item.contentUrl, notes: item.feedback ?? "", createdAt: item.submittedDate ?? item.dueDate }] : []), comments: item.comments ?? [] }));
    const coupons = (legacyCoupons ?? seed.coupons).map((item) => ({ ...item, simulated: true }));
    const notifications = (legacyNotifications ?? seed.notifications).map((item) => ({ ...item, recipientUserId: item.recipientUserId ?? seed.users.find((user) => user.role === "brand")?.id, readAt: item.readAt ?? (item.unread ? null : item.time) }));
    return { ...seed, campaigns, creators, collaborations, deliverables, coupons, notifications, shortlist: legacyShortlist ?? seed.shortlist };
  } catch {
    return seed;
  }
}
