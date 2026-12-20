import { createApi } from "./api.js";
import { selectMetrics } from "../store/selectors.js";

const matches = (item, filters = {}) => Object.entries(filters).every(([key, value]) => value === undefined || value === "" || String(item[key]).toLowerCase().includes(String(value).toLowerCase()));

export function createMockApi(store) {
  const read = () => store.getState();
  const run = (type, payload) => store.runAction(type, payload);
  return createApi({
    login: () => { throw new Error("Demo authentication is disabled. Use the Spring Boot authentication service."); },
    authMe: () => read().users.find((item) => item.id === read().currentActorId) ?? null,
    logout: () => ({ success: true }),
    listBrands: (filters) => read().brands.filter((item) => matches(item, filters)),
    getBrand: (id) => read().brands.find((item) => item.id === Number(id)) ?? null,
    updateBrand: (id, updates) => store.updateBrand(Number(id), updates),
    listCampaigns: (filters) => read().campaigns.filter((item) => matches(item, filters)),
    getCampaign: (id) => read().campaigns.find((item) => item.id === Number(id)) ?? null,
    createCampaign: (input) => run("campaign/create", input),
    updateCampaign: (id, updates) => run("campaign/update", { id, updates }),
    setCampaignStatus: (id, status) => run("campaign/status", { id, status }),
    listCreators: (filters) => read().creators.filter((item) => matches(item, filters)),
    getCreator: (id) => read().creators.find((item) => item.id === Number(id)) ?? null,
    updateCreator: (id, updates) => store.updateCreator(Number(id), updates),
    toggleShortlist: (creatorId) => {
      run("shortlist/toggle", { creatorId });
      return { shortlisted: read().shortlist.includes(Number(creatorId)) };
    },
    listCollaborations: (filters) => read().collaborations.filter((item) => matches(item, filters)),
    inviteCreator: (input) => run("collaboration/invite", input),
    respondToInvite: (id, response) => run("collaboration/respond", { id, ...response }),
    setCollaborationStatus: (id, status) => store.setCollaborationStatus(Number(id), status),
    listDeliverables: (filters) => read().deliverables.filter((item) => matches(item, filters)),
    getDeliverable: (id) => read().deliverables.find((item) => item.id === Number(id)) ?? null,
    submitDeliverable: (id, input) => run("deliverable/submit", { id, ...input }),
    reviewDeliverable: (id, input) => run("deliverable/review", { id, ...input }),
    addDeliverableComment: (id, input) => run("deliverable/comment", { id, ...input }),
    listNotifications: (filters = {}) => read().notifications.filter((item) => item.recipientUserId === read().currentActorId && matches(item, filters)),
    markNotificationRead: (id) => run("notification/read", { id, actorUserId: read().currentActorId }),
    markAllNotificationsRead: () => {
      const updated = read().notifications.filter((item) => item.recipientUserId === read().currentActorId && !item.readAt).length;
      run("notification/readAll", {});
      return { updated };
    },
    listUsers: (filters) => read().users.filter((item) => matches(item, filters)),
    getUser: (id) => read().users.find((item) => item.id === Number(id)) ?? null,
    updateUser: (id, updates) => store.updateUser(Number(id), updates),
    setUserStatus: (id, status) => run("user/status", { id, status }),
    listCoupons: (filters) => read().coupons.filter((item) => matches(item, filters)),
    simulateCouponOrder: (code, amount = 1450) => run("coupon/order", { code, amount }),
    listPayouts: (filters) => read().payouts.filter((item) => matches(item, filters)),
    listOrders: (filters) => read().orders.filter((item) => matches(item, filters)),
    getAnalytics: () => selectMetrics(read()),
    exportReport: () => {
      const state = read();
      const rows = state.campaigns.map((item) => [item.name, item.status, item.budget, item.spent]);
      const csv = ["campaign,status,budget,spent", ...rows.map((row) => row.map((field) => `"${String(field ?? "").replaceAll('"', '""')}"`).join(","))].join("\n");
      return { filename: "collabflow-sample-report.csv", csv };
    },
    listActivity: (filters) => read().activityLog.filter((item) => matches(item, filters)),
    resetDemoData: () => run("store/reset", {}),
  });
}
