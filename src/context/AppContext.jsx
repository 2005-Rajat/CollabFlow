import React, { useMemo } from "react";
import { AppStoreProvider, useAppStore } from "../store/AppStoreProvider.jsx";
import { selectMetrics } from "../store/selectors.js";
import { CAMPAIGN_STATUS, COLLABORATION_STATUS, DELIVERABLE_STATUS } from "../data/seed/statuses.js";

const campaignLabel = {
  [CAMPAIGN_STATUS.DRAFT]: "Draft",
  [CAMPAIGN_STATUS.ACTIVE]: "Active",
  [CAMPAIGN_STATUS.IN_REVIEW]: "In Review",
  [CAMPAIGN_STATUS.COMPLETED]: "Completed",
  [CAMPAIGN_STATUS.ARCHIVED]: "Archived",
};
const collaborationLabel = {
  [COLLABORATION_STATUS.INVITED]: "Pending",
  [COLLABORATION_STATUS.ACCEPTED]: "Accepted",
  [COLLABORATION_STATUS.IN_PROGRESS]: "Accepted",
  [COLLABORATION_STATUS.DECLINED]: "Declined",
  [COLLABORATION_STATUS.COMPLETED]: "Completed",
  [COLLABORATION_STATUS.CANCELLED]: "Cancelled",
};
const deliverableLabel = {
  [DELIVERABLE_STATUS.NOT_STARTED]: "Not Started",
  [DELIVERABLE_STATUS.SUBMITTED]: "Pending Review",
  [DELIVERABLE_STATUS.CHANGES_REQUESTED]: "Revision Required",
  [DELIVERABLE_STATUS.RESUBMITTED]: "Pending Review",
  [DELIVERABLE_STATUS.APPROVED]: "Approved",
  [DELIVERABLE_STATUS.REJECTED]: "Rejected",
};

// Compatibility facade for the existing pages. The canonical store keeps lowercase
// domain enums; older UI components continue to receive the labels they expect.
export function AppProvider({ children }) {
  return <AppStoreProvider>{children}</AppStoreProvider>;
}

export function useAppContext() {
  const { state, runAction, api } = useAppStore();
  const value = useMemo(() => {
    const campaigns = state.campaigns.map((item) => ({ ...item, status: campaignLabel[item.status] ?? item.status }));
    const influencers = state.creators;
    const creatorMap = new Map((state.creators || []).map((c) => [c.id, c]));
    const collaborationRequests = state.collaborations.map((item) => {
      const creator = creatorMap.get(item.creatorId ?? item.influencerId);
      return {
        ...item,
        influencerId: item.creatorId ?? item.influencerId,
        influencerName: creator?.name ?? item.influencerName,
        influencerUsername: creator?.username ?? item.influencerUsername,
        influencerAvatar: creator?.avatar ?? item.influencerAvatar,
        proposedFee: item.fee ?? item.proposedFee,
        status: collaborationLabel[item.status] ?? item.status,
      };
    });
    const deliverables = state.deliverables.map((item) => {
      const creator = creatorMap.get(item.influencerId ?? item.creatorId);
      return {
        ...item,
        influencer: creator?.name ?? item.influencer,
        influencerUsername: creator?.username ?? item.influencerUsername,
        influencerAvatar: creator?.avatar ?? item.influencerAvatar,
        status: deliverableLabel[item.status] ?? item.status,
      };
    });
    const notifications = state.notifications
      .filter((item) => item.recipientUserId === state.currentActorId)
      .map((item) => ({ ...item, unread: !item.readAt, time: item.time ?? item.createdAt }));
    const metrics = selectMetrics(state);
    const safeRun = (type, payload) => {
      try { return runAction(type, payload); } catch (error) { console.warn(error.message); return null; }
    };

    return {
      campaigns,
      influencers,
      shortlist: state.shortlist,
      collaborationRequests,
      deliverables,
      coupons: state.coupons,
      notifications,
      metrics,
      activityLog: state.activityLog,
      orders: state.orders,
      payouts: state.payouts,
      api,
      toggleShortlist: (creatorId) => safeRun("shortlist/toggle", { creatorId }),
      createCampaign: (input = {}) => {
        const campaign = safeRun("campaign/create", {
          ...input,
          name: input.name?.trim() || "Untitled Campaign",
          budget: Number(input.budget) || 50000,
          startDate: input.startDate || new Date().toISOString().slice(0, 10),
          endDate: input.endDate || new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
          status: CAMPAIGN_STATUS.ACTIVE,
        });
        return campaign ? { ...campaign, status: campaignLabel[campaign.status] ?? campaign.status } : null;
      },
      updateCampaign: (id, updates) => safeRun("campaign/update", { id, updates: { ...updates, ...(updates.status ? { status: Object.entries(campaignLabel).find(([, label]) => label === updates.status)?.[0] ?? updates.status } : {}) } }),
      sendCollaborationRequest: (input) => {
        const result = safeRun("collaboration/invite", { campaignId: input.campaignId, creatorId: input.creatorId ?? input.influencerId, fee: Number(input.fee ?? input.proposedFee), deliverableType: input.deliverableType, message: input.message });
        return result ? { ...result, status: collaborationLabel[result.status] } : false;
      },
      respondToCollaborationRequest: (id, status, note = "") => {
        const nextStatus = status === "Accepted" || status === "accepted" ? COLLABORATION_STATUS.ACCEPTED : COLLABORATION_STATUS.DECLINED;
        return safeRun("collaboration/respond", { id, status: nextStatus, note });
      },
      submitDeliverableDraft: (id, input) => safeRun("deliverable/submit", { id, contentUrl: input?.contentUrl, notes: input?.notes }),
      approveDeliverable: (id, feedback = "") => safeRun("deliverable/review", { id, decision: "approve", reason: feedback }),
      requestDeliverableRevision: (id, reason) => safeRun("deliverable/review", { id, decision: "request_changes", reason }),
      rejectDeliverable: (id, reason) => safeRun("deliverable/review", { id, decision: "reject", reason }),
      addDeliverableComment: (id, body) => safeRun("deliverable/comment", { id, body }),
      simulateCouponOrder: (code, amount = 1450) => safeRun("coupon/order", { code, amount }),
      addNotification: (title, message, type = "general") => {
        const recipient = state.currentActorId === 1 ? state.users.find((item) => item.role === "influencer")?.id : state.users.find((item) => item.role === "brand")?.id;
        return safeRun("notification/add", { recipientUserId: recipient, title, message, type, targetType: type });
      },
      markNotificationRead: (id) => safeRun("notification/read", { id, actorUserId: state.currentActorId }),
      markAllNotificationsRead: () => safeRun("notification/readAll", {}),
      suspendUser: (id) => safeRun("user/status", { id, status: "suspended" }),
      activateUser: (id) => safeRun("user/status", { id, status: "active" }),
      resetDemoData: () => safeRun("store/reset", {}),
    };
  }, [state, runAction, api]);

  return value;
}
