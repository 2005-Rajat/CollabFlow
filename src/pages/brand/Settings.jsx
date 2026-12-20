import React, { useState } from "react";
import { Check, Moon, Sun } from "lucide-react";
import WorkspaceLayout from "../../layouts/WorkspaceLayout";
import { useAuth } from "../../context/AuthContext";
import HumanAvatar from "../../components/HumanAvatar";

export default function SettingsPage({ area = "brand" }) {
  const { currentUser } = useAuth();
  const [saved, setSaved] = useState(false);
  const [company, setCompany] = useState(
    () => localStorage.getItem("collabflow-company") || currentUser?.company || "Urban Style Co."
  );
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(true);

  const handleSave = (e) => {
    e.preventDefault();
    localStorage.setItem("collabflow-company", company);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <WorkspaceLayout area={area}>
      <div className="page-header">
        <div>
          <p className="eyebrow">Workspace Preferences</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Account & Settings
          </h1>
          <p className="page-description">
            Customize how your team works, update brand details, and set notification alerts.
          </p>
        </div>
      </div>

      <div className="settings-panel panel max-w-2xl">
        <form onSubmit={handleSave}>
          <div className="settings-section">
            <h2>Your profile</h2>
            <p>This is how you appear to creators and collaborators across the platform.</p>

            <div className="flex items-center gap-4 my-4">
              <HumanAvatar
                src={currentUser?.avatar || "/images/about/student-dev.jpg"}
                name={currentUser?.name || "Rajat Sharma"}
                size={64}
                rounded="16px"
              />
              <div>
                <strong className="block text-sm text-slate-900">{currentUser?.name || "Rajat Sharma"}</strong>
                <span className="text-xs text-slate-500">{currentUser?.email || "brand@demo.com"}</span>
                <span className="block mt-1 text-[11px] text-purple-600 font-medium">Demo user profile</span>
              </div>
            </div>

            <label className="field">
              <span>Organization or Brand Name</span>
              <input
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g. Urban Style Co."
              />
            </label>

            <label className="field mt-3">
              <span>Workspace Contact Email</span>
              <input
                value={currentUser?.email || "hello@collabflow.app"}
                readOnly
                className="bg-slate-50 cursor-not-allowed opacity-80"
              />
            </label>
          </div>

          <div className="settings-section">
            <h2>Notification preferences</h2>
            <p>Choose when CollabFlow pings your inbox.</p>

            <button
              type="button"
              className="toggle-row"
              onClick={() => setEmailAlerts((v) => !v)}
            >
              <span>Email me whenever a creator submits a draft</span>
              <i className={emailAlerts ? "on" : ""}><b /></i>
            </button>

            <button
              type="button"
              className="toggle-row"
              onClick={() => setWeeklyDigest((v) => !v)}
            >
              <span>Send a gentle Monday morning campaign summary</span>
              <i className={weeklyDigest ? "on" : ""}><b /></i>
            </button>
          </div>

          <div className="form-actions">
            {saved && (
              <span className="save-message inline-flex items-center gap-1.5 text-emerald-600 font-semibold text-xs">
                <Check size={15} /> Preferences saved successfully
              </span>
            )}
            <button className="button button-primary" type="submit">
              Save changes
            </button>
          </div>
        </form>
      </div>
    </WorkspaceLayout>
  );
}
