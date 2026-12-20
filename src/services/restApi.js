import { createApi } from "./api.js";

/** Future adapter with the same API as the mock service. It is not mounted in Gate 0. */
export function createRestApi({ baseUrl = "/api", getToken = () => null, fetchImpl = fetch } = {}) {
  const request = async (path, { method = "GET", body } = {}) => {
    const token = getToken();
    const response = await fetchImpl(`${baseUrl}${path}`, {
      method,
      headers: { Accept: "application/json", ...(body ? { "Content-Type": "application/json" } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    if (!response.ok) throw new Error(`API request failed (${response.status}).`);
    if (response.status === 204) return null;
    return response.json();
  };
  const id = (value) => encodeURIComponent(value);
  return createApi({
    login: (body) => request("/auth/login", { method: "POST", body }), authMe: () => request("/auth/me"), logout: () => request("/auth/logout", { method: "POST" }),
    listBrands: (filters = {}) => request(`/brands${query(filters)}`), getBrand: (value) => request(`/brands/${id(value)}`), updateBrand: (value, body) => request(`/brands/${id(value)}`, { method: "PATCH", body }),
    listCampaigns: (filters = {}) => request(`/campaigns${query(filters)}`), getCampaign: (value) => request(`/campaigns/${id(value)}`), createCampaign: (body) => request("/campaigns", { method: "POST", body }), updateCampaign: (value, body) => request(`/campaigns/${id(value)}`, { method: "PATCH", body }), setCampaignStatus: (value, status) => request(`/campaigns/${id(value)}/status`, { method: "PATCH", body: { status } }),
    listCreators: (filters = {}) => request(`/creators${query(filters)}`), getCreator: (value) => request(`/creators/${id(value)}`), updateCreator: (value, body) => request(`/creators/${id(value)}`, { method: "PATCH", body }), toggleShortlist: (value) => request(`/creators/${id(value)}/shortlist`, { method: "PUT" }),
    listCollaborations: (filters = {}) => request(`/collaborations${query(filters)}`), inviteCreator: (body) => request("/collaborations", { method: "POST", body }), respondToInvite: (value, body) => request(`/collaborations/${id(value)}/respond`, { method: "POST", body }), setCollaborationStatus: (value, status) => request(`/collaborations/${id(value)}/status`, { method: "PATCH", body: { status } }),
    listDeliverables: (filters = {}) => request(`/deliverables${query(filters)}`), getDeliverable: (value) => request(`/deliverables/${id(value)}`), submitDeliverable: (value, body) => request(`/deliverables/${id(value)}/versions`, { method: "POST", body }), reviewDeliverable: (value, body) => request(`/deliverables/${id(value)}/review`, { method: "POST", body }), addDeliverableComment: (value, body) => request(`/deliverables/${id(value)}/comments`, { method: "POST", body }),
    listNotifications: (filters = {}) => request(`/notifications${query(filters)}`), markNotificationRead: (value) => request(`/notifications/${id(value)}/read`, { method: "PATCH" }), markAllNotificationsRead: () => request("/notifications/read-all", { method: "POST" }),
    listUsers: (filters = {}) => request(`/users${query(filters)}`), getUser: (value) => request(`/users/${id(value)}`), updateUser: (value, body) => request(`/users/${id(value)}`, { method: "PATCH", body }), setUserStatus: (value, status) => request(`/users/${id(value)}/status`, { method: "PATCH", body: { status } }),
    listCoupons: (filters = {}) => request(`/coupons${query(filters)}`), simulateCouponOrder: (code, amount) => request(`/coupons/${id(code)}/simulate-order`, { method: "POST", body: { amount } }), listPayouts: (filters = {}) => request(`/payouts${query(filters)}`), listOrders: (filters = {}) => request(`/orders${query(filters)}`), getAnalytics: () => request("/reports/analytics"), exportReport: (filters = {}) => request(`/reports/export${query(filters)}`), listActivity: (filters = {}) => request(`/activity${query(filters)}`), resetDemoData: () => request("/demo/reset", { method: "POST" }),
  }, { delayMs: 0 });
}

function query(filters) {
  const params = new URLSearchParams(Object.entries(filters).filter(([, value]) => value !== undefined && value !== "").map(([key, value]) => [key, String(value)]));
  return params.size ? `?${params}` : "";
}
