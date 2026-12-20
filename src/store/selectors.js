export const selectUserById = (state, id) => state.users.find((item) => item.id === Number(id)) ?? null;
export const selectCreatorById = (state, id) => state.creators.find((item) => item.id === Number(id)) ?? null;
export const selectCampaignById = (state, id) => state.campaigns.find((item) => item.id === Number(id)) ?? null;
export const selectDeliverableById = (state, id) => state.deliverables.find((item) => item.id === Number(id)) ?? null;
export const selectCollaborationById = (state, id) => state.collaborations.find((item) => item.id === Number(id)) ?? null;
export const selectCampaignsByBrand = (state, brandId) => state.campaigns.filter((item) => item.brandId === Number(brandId));
export const selectCollaborationsByCreator = (state, creatorId) => state.collaborations.filter((item) => item.creatorId === Number(creatorId));
export const selectDeliverablesByCreator = (state, creatorId) => state.deliverables.filter((item) => item.influencerId === Number(creatorId));
export const selectDeliverablesByCampaign = (state, campaignId) => state.deliverables.filter((item) => item.campaignId === Number(campaignId));
export const selectUnreadNotifications = (state, userId) => state.notifications.filter((item) => item.recipientUserId === Number(userId) && !item.readAt);
export const selectActivityForTarget = (state, targetType, targetId) => state.activityLog.filter((item) => item.targetType === targetType && item.targetId === Number(targetId));
export const selectMetrics = (state) => {
  const totalSpent = state.campaigns.reduce((sum, item) => sum + (Number(item.spent) || 0), 0);
  const totalRevenue = state.coupons.reduce((sum, item) => sum + (Number(item.revenue) || 0), 0);
  const pendingDeliverables = state.deliverables.filter((item) => ["submitted", "resubmitted"].includes(item.status)).length;
  const approvedDeliverables = state.deliverables.filter((item) => item.status === "approved").length;
  return {
    totalCampaigns: state.campaigns.length,
    activeCampaigns: state.campaigns.filter((item) => item.status === "active").length,
    totalCreators: state.creators.length,
    totalSpent,
    totalRevenue,
    roiPercentage: totalSpent ? (((totalRevenue - totalSpent) / totalSpent) * 100).toFixed(1) : "0.0",
    revenueMultiple: totalSpent ? (totalRevenue / totalSpent).toFixed(2) : "0.00",
    totalOrders: state.coupons.reduce((sum, item) => sum + (Number(item.uses) || 0), 0),
    pendingDeliverables,
    approvedDeliverables,
  };
};
