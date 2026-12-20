export const COLLABORATION_STATUS = Object.freeze({
  INVITED: "invited",
  ACCEPTED: "accepted",
  DECLINED: "declined",
  IN_PROGRESS: "in_progress",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
});

export const DELIVERABLE_STATUS = Object.freeze({
  NOT_STARTED: "not_started",
  SUBMITTED: "submitted",
  CHANGES_REQUESTED: "changes_requested",
  RESUBMITTED: "resubmitted",
  APPROVED: "approved",
  REJECTED: "rejected",
});

export const CAMPAIGN_STATUS = Object.freeze({
  DRAFT: "draft",
  ACTIVE: "active",
  IN_REVIEW: "in_review",
  COMPLETED: "completed",
  ARCHIVED: "archived",
});

export const USER_STATUS = Object.freeze({ ACTIVE: "active", SUSPENDED: "suspended" });
export const PAYOUT_STATUS = Object.freeze({ PENDING: "pending", PAID: "paid" });
