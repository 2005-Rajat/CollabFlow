import React from "react";
import { Link } from "react-router-dom";
import {
  CircleDollarSign,
  ChevronRight,
  Clock3,
  Megaphone,
  Sparkles,
  Users,
} from "lucide-react";
import WorkspaceLayout from "../../layouts/WorkspaceLayout";
import StatCard from "../../components/StatCard";
import HumanAvatar from "../../components/HumanAvatar";
import { SampleTag } from "../../components/StatusBadge";
import { useAuth } from "../../context/AuthContext";

export default function SimpleRolePage({ area = "influencer", title = "Welcome back" }) {
  const isAdmin = area === "admin";
  const { currentUser } = useAuth();

  return (
    <WorkspaceLayout area={area}>
      <div className="page-header">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <p className="eyebrow !mb-0">{isAdmin ? "Administration" : "Creator Portal"}</p>
            <SampleTag text={isAdmin ? "Admin view" : "Sample creator view"} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {title}
          </h1>
          <p className="page-description">
            {isAdmin
              ? "Oversee user registrations, manage active brands, and monitor platform health."
              : "Review your campaign invitations, deliverable due dates, and tracked earnings."}
          </p>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          icon={Users}
          label={isAdmin ? "Registered users" : "Active collaborations"}
          value={isAdmin ? "1,284" : "4"}
          change="+12.5%"
          tone="purple"
        />
        <StatCard
          icon={Sparkles}
          label={isAdmin ? "Active brands" : "Upcoming deliverables"}
          value={isAdmin ? "86" : "2"}
          change="+8.1%"
          tone="blue"
        />
        <StatCard
          icon={CircleDollarSign}
          label={isAdmin ? "Verified creators" : "Earned this month"}
          value={isAdmin ? "1,198" : "₹42,000"}
          change="+18.4%"
          tone="green"
        />
        <StatCard
          icon={Clock3}
          label={isAdmin ? "Platform campaigns" : "Completed campaigns"}
          value={isAdmin ? "42" : "18"}
          change="+5.2%"
          tone="orange"
        />
      </div>

      <div className="dashboard-grid">
        <section className="panel table-panel">
          <div className="panel-heading">
            <div>
              <h2>{isAdmin ? "User accounts overview" : "Active invitations"}</h2>
              <p>{isAdmin ? "Recent registrations" : "Brand collaborations waiting for your response"}</p>
            </div>
          </div>

          <div className="simple-list p-4">
            <div className="flex items-center gap-3 py-3 border-b border-slate-100">
              <HumanAvatar
                src="/images/creators/ananya-kapoor.jpg"
                name="Ananya Kapoor"
                size={40}
              />
              <div className="flex-1 min-w-0">
                <strong className="block text-sm text-slate-900">
                  {isAdmin ? "Ananya Kapoor" : "Glow Naturally Summer Launch"}
                </strong>
                <span className="text-xs text-slate-500">
                  {isAdmin ? "Creator Account · Mumbai" : "GlowSkin · 1 Reel + 2 Stories · ₹15,000"}
                </span>
              </div>
              <button className="table-action text-xs font-semibold">
                View <ChevronRight size={14} />
              </button>
            </div>

            <div className="flex items-center gap-3 py-3">
              <HumanAvatar
                src="/images/creators/aarav-mehta.jpg"
                name="Aarav Mehta"
                size={40}
              />
              <div className="flex-1 min-w-0">
                <strong className="block text-sm text-slate-900">
                  {isAdmin ? "Aarav Mehta" : "Summer Streetwear Lookbook"}
                </strong>
                <span className="text-xs text-slate-500">
                  {isAdmin ? "Creator Account · Delhi" : "Urban Style Co. · 1 Lookbook Reel · ₹18,000"}
                </span>
              </div>
              <button className="table-action text-xs font-semibold">
                View <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </section>

        <section className="panel quick-panel">
          <div className="panel-heading">
            <div>
              <h2>Recent activity</h2>
              <p>Updates from your collaborations</p>
            </div>
          </div>

          <div className="activity-list">
            <p><b />New campaign invitation received from GlowSkin</p>
            <p><b />Deliverable draft approved by Urban Style Co.</p>
            <p><b />Payout of ₹18,000 queued for release</p>
          </div>
        </section>
      </div>
    </WorkspaceLayout>
  );
}
