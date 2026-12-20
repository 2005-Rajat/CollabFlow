CREATE TABLE users (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  email VARCHAR(254) NOT NULL,
  password_hash VARCHAR(100) NOT NULL,
  display_name VARCHAR(120) NOT NULL,
  role VARCHAR(20) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
  email_verified_at TIMESTAMP(6) NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  CONSTRAINT uq_users_email UNIQUE (email),
  CONSTRAINT chk_users_role CHECK (role IN ('BRAND','INFLUENCER','ADMIN')),
  CONSTRAINT chk_users_status CHECK (status IN ('ACTIVE','SUSPENDED'))
) ENGINE=InnoDB;

CREATE TABLE brands (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  name VARCHAR(180) NOT NULL,
  website VARCHAR(500) NULL,
  industry VARCHAR(100) NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  CONSTRAINT uq_brands_user UNIQUE (user_id),
  CONSTRAINT fk_brands_user FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB;

CREATE TABLE influencer_profiles (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  handle VARCHAR(120) NULL,
  bio TEXT NULL,
  country_code VARCHAR(2) NULL,
  city VARCHAR(120) NULL,
  niches JSON NOT NULL,
  portfolio_links JSON NOT NULL,
  provider_key VARCHAR(80) NULL,
  provider_profile_id VARCHAR(180) NULL,
  metrics_updated_at TIMESTAMP(6) NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  CONSTRAINT uq_influencer_profiles_user UNIQUE (user_id),
  CONSTRAINT fk_influencer_profiles_user FOREIGN KEY (user_id) REFERENCES users(id),
  INDEX ix_influencer_profiles_provider (provider_key, provider_profile_id)
) ENGINE=InnoDB;

CREATE TABLE social_accounts (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  influencer_profile_id VARCHAR(36) NOT NULL,
  platform VARCHAR(40) NOT NULL,
  platform_user_id VARCHAR(180) NULL,
  handle VARCHAR(120) NOT NULL,
  profile_url VARCHAR(500) NULL,
  followers BIGINT NULL,
  engagement_rate DECIMAL(8,5) NULL,
  average_views BIGINT NULL,
  verified_at TIMESTAMP(6) NULL,
  metrics_updated_at TIMESTAMP(6) NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_social_accounts_profile FOREIGN KEY (influencer_profile_id) REFERENCES influencer_profiles(id),
  CONSTRAINT uq_social_accounts_platform_handle UNIQUE (platform, handle),
  INDEX ix_social_accounts_followers (platform, followers),
  INDEX ix_social_accounts_engagement (engagement_rate)
) ENGINE=InnoDB;

CREATE TABLE campaigns (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  brand_id VARCHAR(36) NOT NULL,
  title VARCHAR(180) NOT NULL,
  description TEXT NULL,
  brief MEDIUMTEXT NULL,
  industry VARCHAR(100) NULL,
  budget DECIMAL(14,2) NOT NULL,
  currency CHAR(3) NOT NULL DEFAULT 'INR',
  starts_on DATE NULL,
  ends_on DATE NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
  target_platforms JSON NOT NULL,
  target_categories JSON NOT NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_campaigns_brand FOREIGN KEY (brand_id) REFERENCES brands(id),
  CONSTRAINT chk_campaign_status CHECK (status IN ('DRAFT','ACTIVE','IN_REVIEW','COMPLETED','ARCHIVED')),
  CONSTRAINT chk_campaign_budget CHECK (budget >= 0),
  INDEX ix_campaigns_brand_status (brand_id, status),
  INDEX ix_campaigns_dates (starts_on, ends_on)
) ENGINE=InnoDB;

CREATE TABLE campaign_requirements (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  campaign_id VARCHAR(36) NOT NULL,
  deliverable_type VARCHAR(80) NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  due_offset_days INT NULL,
  instructions TEXT NULL,
  CONSTRAINT fk_campaign_requirements_campaign FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,
  CONSTRAINT chk_campaign_requirement_quantity CHECK (quantity > 0),
  INDEX ix_campaign_requirements_campaign (campaign_id)
) ENGINE=InnoDB;

CREATE TABLE collaborations (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  campaign_id VARCHAR(36) NOT NULL,
  influencer_profile_id VARCHAR(36) NOT NULL,
  agreed_fee DECIMAL(14,2) NOT NULL,
  currency CHAR(3) NOT NULL DEFAULT 'INR',
  status VARCHAR(20) NOT NULL DEFAULT 'INVITED',
  invited_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  accepted_at TIMESTAMP(6) NULL,
  completed_at TIMESTAMP(6) NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_collaborations_campaign FOREIGN KEY (campaign_id) REFERENCES campaigns(id),
  CONSTRAINT fk_collaborations_influencer FOREIGN KEY (influencer_profile_id) REFERENCES influencer_profiles(id),
  CONSTRAINT chk_collaboration_status CHECK (status IN ('INVITED','ACCEPTED','DECLINED','IN_PROGRESS','COMPLETED','CANCELLED')),
  CONSTRAINT chk_collaboration_fee CHECK (agreed_fee >= 0),
  CONSTRAINT uq_collaboration_campaign_influencer UNIQUE (campaign_id, influencer_profile_id),
  INDEX ix_collaborations_influencer_status (influencer_profile_id, status)
) ENGINE=InnoDB;

CREATE TABLE invitations (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  collaboration_id VARCHAR(36) NOT NULL,
  invitation_message TEXT NULL,
  response_note TEXT NULL,
  responded_at TIMESTAMP(6) NULL,
  CONSTRAINT uq_invitations_collaboration UNIQUE (collaboration_id),
  CONSTRAINT fk_invitations_collaboration FOREIGN KEY (collaboration_id) REFERENCES collaborations(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE deliverables (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  collaboration_id VARCHAR(36) NOT NULL,
  title VARCHAR(180) NOT NULL,
  deliverable_type VARCHAR(80) NOT NULL,
  due_at TIMESTAMP(6) NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'NOT_STARTED',
  approved_at TIMESTAMP(6) NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_deliverables_collaboration FOREIGN KEY (collaboration_id) REFERENCES collaborations(id),
  CONSTRAINT chk_deliverable_status CHECK (status IN ('NOT_STARTED','SUBMITTED','CHANGES_REQUESTED','RESUBMITTED','APPROVED','REJECTED')),
  INDEX ix_deliverables_collab_status (collaboration_id, status),
  INDEX ix_deliverables_due (due_at)
) ENGINE=InnoDB;

CREATE TABLE deliverable_versions (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  deliverable_id VARCHAR(36) NOT NULL,
  version_number INT NOT NULL,
  content_url VARCHAR(1500) NOT NULL,
  notes TEXT NULL,
  created_by VARCHAR(36) NOT NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_deliverable_versions_deliverable FOREIGN KEY (deliverable_id) REFERENCES deliverables(id) ON DELETE CASCADE,
  CONSTRAINT fk_deliverable_versions_user FOREIGN KEY (created_by) REFERENCES users(id),
  CONSTRAINT uq_deliverable_version UNIQUE (deliverable_id, version_number)
) ENGINE=InnoDB;

CREATE TABLE deliverable_comments (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  deliverable_id VARCHAR(36) NOT NULL,
  author_user_id VARCHAR(36) NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_deliverable_comments_deliverable FOREIGN KEY (deliverable_id) REFERENCES deliverables(id) ON DELETE CASCADE,
  CONSTRAINT fk_deliverable_comments_user FOREIGN KEY (author_user_id) REFERENCES users(id),
  INDEX ix_deliverable_comments_time (deliverable_id, created_at)
) ENGINE=InnoDB;

CREATE TABLE coupons (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  collaboration_id VARCHAR(36) NOT NULL,
  code VARCHAR(80) NOT NULL,
  discount_percent DECIMAL(5,2) NULL,
  commission_percent DECIMAL(5,2) NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_coupons_collaboration FOREIGN KEY (collaboration_id) REFERENCES collaborations(id),
  CONSTRAINT uq_coupons_code UNIQUE (code),
  CONSTRAINT uq_coupons_collaboration UNIQUE (collaboration_id)
) ENGINE=InnoDB;

CREATE TABLE orders (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  coupon_id VARCHAR(36) NOT NULL,
  external_order_id VARCHAR(180) NOT NULL,
  amount DECIMAL(14,2) NOT NULL,
  currency CHAR(3) NOT NULL,
  occurred_at TIMESTAMP(6) NOT NULL,
  source VARCHAR(80) NOT NULL,
  CONSTRAINT fk_orders_coupon FOREIGN KEY (coupon_id) REFERENCES coupons(id),
  CONSTRAINT uq_orders_source_external UNIQUE (source, external_order_id),
  INDEX ix_orders_coupon_time (coupon_id, occurred_at)
) ENGINE=InnoDB;

CREATE TABLE payouts (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  collaboration_id VARCHAR(36) NOT NULL,
  influencer_profile_id VARCHAR(36) NOT NULL,
  amount DECIMAL(14,2) NOT NULL,
  currency CHAR(3) NOT NULL DEFAULT 'INR',
  status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  due_at TIMESTAMP(6) NULL,
  paid_at TIMESTAMP(6) NULL,
  external_reference VARCHAR(180) NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_payouts_collaboration FOREIGN KEY (collaboration_id) REFERENCES collaborations(id),
  CONSTRAINT fk_payouts_influencer FOREIGN KEY (influencer_profile_id) REFERENCES influencer_profiles(id),
  CONSTRAINT chk_payout_status CHECK (status IN ('PENDING','PAID','FAILED','CANCELLED')),
  INDEX ix_payouts_influencer_status (influencer_profile_id, status)
) ENGINE=InnoDB;

CREATE TABLE notifications (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  recipient_user_id VARCHAR(36) NOT NULL,
  actor_user_id VARCHAR(36) NULL,
  type VARCHAR(80) NOT NULL,
  title VARCHAR(180) NOT NULL,
  message VARCHAR(1000) NOT NULL,
  target_type VARCHAR(80) NULL,
  target_id VARCHAR(36) NULL,
  read_at TIMESTAMP(6) NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_notifications_recipient FOREIGN KEY (recipient_user_id) REFERENCES users(id),
  CONSTRAINT fk_notifications_actor FOREIGN KEY (actor_user_id) REFERENCES users(id),
  INDEX ix_notifications_user_unread (recipient_user_id, read_at, created_at)
) ENGINE=InnoDB;

CREATE TABLE activity_logs (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  actor_user_id VARCHAR(36) NULL,
  action VARCHAR(120) NOT NULL,
  target_type VARCHAR(80) NULL,
  target_id VARCHAR(36) NULL,
  details JSON NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_activity_actor FOREIGN KEY (actor_user_id) REFERENCES users(id),
  INDEX ix_activity_actor_time (actor_user_id, created_at),
  INDEX ix_activity_target (target_type, target_id)
) ENGINE=InnoDB;

CREATE TABLE saved_creators (
  brand_id VARCHAR(36) NOT NULL,
  influencer_profile_id VARCHAR(36) NOT NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (brand_id, influencer_profile_id),
  CONSTRAINT fk_saved_creators_brand FOREIGN KEY (brand_id) REFERENCES brands(id),
  CONSTRAINT fk_saved_creators_influencer FOREIGN KEY (influencer_profile_id) REFERENCES influencer_profiles(id)
) ENGINE=InnoDB;

CREATE TABLE saved_searches (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  brand_id VARCHAR(36) NOT NULL,
  name VARCHAR(120) NOT NULL,
  filters JSON NOT NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_saved_searches_brand FOREIGN KEY (brand_id) REFERENCES brands(id),
  INDEX ix_saved_searches_brand (brand_id)
) ENGINE=InnoDB;

CREATE TABLE audit_logs (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  actor_user_id VARCHAR(36) NULL,
  action VARCHAR(120) NOT NULL,
  target_type VARCHAR(80) NULL,
  target_id VARCHAR(36) NULL,
  outcome VARCHAR(32) NOT NULL,
  details JSON NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_audit_actor FOREIGN KEY (actor_user_id) REFERENCES users(id),
  INDEX ix_audit_actor_time (actor_user_id, created_at),
  INDEX ix_audit_target (target_type, target_id)
) ENGINE=InnoDB;

CREATE TABLE refresh_tokens (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  family_id VARCHAR(36) NOT NULL,
  token_hash VARCHAR(64) NOT NULL,
  expires_at TIMESTAMP(6) NOT NULL,
  revoked_at TIMESTAMP(6) NULL,
  replaced_by_hash VARCHAR(64) NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_refresh_tokens_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT uq_refresh_token_hash UNIQUE (token_hash),
  INDEX ix_refresh_token_family (family_id),
  INDEX ix_refresh_token_user_expiry (user_id, expires_at)
) ENGINE=InnoDB;

CREATE TABLE one_time_tokens (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  purpose VARCHAR(32) NOT NULL,
  token_hash VARCHAR(64) NOT NULL,
  expires_at TIMESTAMP(6) NOT NULL,
  consumed_at TIMESTAMP(6) NULL,
  created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_one_time_tokens_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT uq_one_time_token_hash UNIQUE (token_hash),
  CONSTRAINT chk_one_time_purpose CHECK (purpose IN ('EMAIL_VERIFICATION','PASSWORD_RESET')),
  INDEX ix_one_time_user_purpose (user_id, purpose, expires_at)
) ENGINE=InnoDB;

CREATE TABLE auth_rate_limit_buckets (
  bucket_key VARCHAR(64) NOT NULL PRIMARY KEY,
  window_started_at TIMESTAMP(6) NOT NULL,
  request_count INT NOT NULL,
  updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  INDEX ix_auth_rate_bucket_window (window_started_at)
) ENGINE=InnoDB;
