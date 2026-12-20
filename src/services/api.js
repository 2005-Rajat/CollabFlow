const DEFAULT_DELAY_MS = 250;

const wait = (duration) => new Promise((resolve) => setTimeout(resolve, duration));

/**
 * Shared service contract. Pass either the local mock adapter or a future REST
 * adapter; page code can keep calling the same async methods after the backend
 * is introduced.
 */
export function createApi(adapter, { delayMs = DEFAULT_DELAY_MS } = {}) {
  const call = async (operation, ...args) => {
    await wait(delayMs);
    return adapter[operation](...args);
  };

  return {
    auth: {
      // POST /api/auth/login
      login: (credentials) => call("login", credentials),
      // GET /api/auth/me
      me: () => call("authMe"),
      // POST /api/auth/logout
      logout: () => call("logout"),
    },
    brands: {
      // GET /api/brands
      list: (filters) => call("listBrands", filters),
      // GET /api/brands/:id
      get: (id) => call("getBrand", id),
      // PATCH /api/brands/:id
      update: (id, updates) => call("updateBrand", id, updates),
    },
    campaigns: {
      // GET /api/campaigns
      list: (filters) => call("listCampaigns", filters),
      // GET /api/campaigns/:id
      get: (id) => call("getCampaign", id),
      // POST /api/campaigns
      create: (input) => call("createCampaign", input),
      // PATCH /api/campaigns/:id
      update: (id, updates) => call("updateCampaign", id, updates),
      // PATCH /api/campaigns/:id/status
      setStatus: (id, status) => call("setCampaignStatus", id, status),
    },
    creators: {
      // GET /api/creators
      list: (filters) => call("listCreators", filters),
      // GET /api/creators/:id
      get: (id) => call("getCreator", id),
      // PATCH /api/creators/:id
      update: (id, updates) => call("updateCreator", id, updates),
      // PUT /api/creators/:id/shortlist
      toggleShortlist: (id) => call("toggleShortlist", id),
    },
    collaborations: {
      // GET /api/collaborations
      list: (filters) => call("listCollaborations", filters),
      // POST /api/collaborations
      invite: (input) => call("inviteCreator", input),
      // POST /api/collaborations/:id/respond
      respond: (id, response) => call("respondToInvite", id, response),
      // PATCH /api/collaborations/:id/status
      setStatus: (id, status) => call("setCollaborationStatus", id, status),
    },
    deliverables: {
      // GET /api/deliverables
      list: (filters) => call("listDeliverables", filters),
      // GET /api/deliverables/:id
      get: (id) => call("getDeliverable", id),
      // POST /api/deliverables/:id/versions
      submit: (id, input) => call("submitDeliverable", id, input),
      // POST /api/deliverables/:id/review
      review: (id, input) => call("reviewDeliverable", id, input),
      // POST /api/deliverables/:id/comments
      addComment: (id, input) => call("addDeliverableComment", id, input),
    },
    notifications: {
      // GET /api/notifications
      list: (filters) => call("listNotifications", filters),
      // PATCH /api/notifications/:id/read
      markRead: (id) => call("markNotificationRead", id),
      // POST /api/notifications/read-all
      markAllRead: () => call("markAllNotificationsRead"),
    },
    users: {
      // GET /api/users
      list: (filters) => call("listUsers", filters),
      // GET /api/users/:id
      get: (id) => call("getUser", id),
      // PATCH /api/users/:id
      update: (id, updates) => call("updateUser", id, updates),
      // PATCH /api/users/:id/status
      setStatus: (id, status) => call("setUserStatus", id, status),
    },
    coupons: {
      // GET /api/coupons
      list: (filters) => call("listCoupons", filters),
      // POST /api/coupons/:code/simulate-order
      simulateOrder: (code, amount) => call("simulateCouponOrder", code, amount),
    },
    orders: {
      // GET /api/orders
      list: (filters) => call("listOrders", filters),
    },
    payouts: {
      // GET /api/payouts
      list: (filters) => call("listPayouts", filters),
    },
    reports: {
      // GET /api/reports/analytics
      analytics: () => call("getAnalytics"),
      // GET /api/reports/export
      export: (filters) => call("exportReport", filters),
    },
    activity: {
      // GET /api/activity
      list: (filters) => call("listActivity", filters),
    },
    demo: {
      // POST /api/demo/reset
      reset: () => call("resetDemoData"),
    },
  };
}

export { DEFAULT_DELAY_MS };
