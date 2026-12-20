import React, { useState } from "react";
import {
  Users,
  ShieldCheck,
  Search,
  Filter,
  Plus,
  CheckCircle2,
  XCircle,
  MoreHorizontal,
} from "lucide-react";
import WorkspaceLayout from "../../layouts/WorkspaceLayout";
import { users as initialUsers } from "../../data/users";
import { useAppContext } from "../../context/AppContext";
import HumanAvatar from "../../components/HumanAvatar";
import { SampleTag } from "../../components/StatusBadge";
import Toast from "../../components/Toast";

export default function AdminUsers() {
  const { influencers } = useAppContext();
  const [userList, setUserList] = useState([
    ...initialUsers,
    {
      id: 4,
      name: "Ananya Kapoor",
      email: "ananya@creator.io",
      role: "influencer",
      username: "@ananyakapoor",
      avatar: "/images/creators/ananya-kapoor.jpg",
      status: "Active",
      verified: true,
    },
    {
      id: 5,
      name: "GlowSkin Marketing",
      email: "brand.glow@demo.com",
      role: "brand",
      company: "GlowSkin Organics",
      avatar: "/images/about/student-dev.jpg",
      status: "Active",
      verified: true,
    },
  ]);

  const [filterRole, setFilterRole] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [toastInfo, setToastInfo] = useState({ show: false, title: "", message: "" });

  const filtered = userList.filter((u) => {
    const matchesRole = filterRole === "all" || u.role === filterRole;
    const matchesSearch = `${u.name} ${u.email} ${u.role}`.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesRole && matchesSearch;
  });

  const toggleUserStatus = (id) => {
    setUserList((prev) =>
      prev.map((u) => {
        if (u.id === id) {
          const next = u.status === "Suspended" ? "Active" : "Suspended";
          setToastInfo({
            show: true,
            title: `Account ${next}`,
            message: `${u.name}'s account status was set to ${next}.`,
          });
          return { ...u, status: next };
        }
        return u;
      })
    );
  };

  return (
    <WorkspaceLayout area="admin">
      <Toast
        show={toastInfo.show}
        title={toastInfo.title}
        message={toastInfo.message}
        onClose={() => setToastInfo({ show: false, title: "", message: "" })}
      />

      <div className="page-header mb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="eyebrow !mb-0">Access & Identity</span>
            <SampleTag text="User Directory" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Registered Accounts
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xl mt-1">
            Manage Brand teams, Creator profiles, and Administrator accounts across the CollabFlow workspace.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="filter-bar mb-6">
        <div className="field-search flex-1 max-w-md">
          <Search size={16} className="text-slate-400" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search accounts by name or email..."
            className="text-xs"
          />
        </div>

        {["all", "brand", "influencer", "admin"].map((role) => (
          <button
            key={role}
            onClick={() => setFilterRole(role)}
            className={`filter-button ${filterRole === role ? "selected" : ""}`}
          >
            {role === "all" ? "All Roles" : role === "influencer" ? "Creators" : role.charAt(0).toUpperCase() + role.slice(1)}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="panel table-panel">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Company / Handle</th>
                <th>Verification</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <HumanAvatar
                        src={user.avatar}
                        name={user.name}
                        size={36}
                        rounded="50%"
                      />
                      <div>
                        <strong className="block text-xs text-slate-900 dark:text-slate-100 font-semibold">
                          {user.name}
                        </strong>
                        <span className="text-[11px] text-slate-400 font-mono">
                          {user.email}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {user.role}
                    </span>
                  </td>
                  <td>
                    <span className="text-xs text-slate-600 dark:text-slate-400">
                      {user.company || user.username || "System Admin"}
                    </span>
                  </td>
                  <td>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
                      <ShieldCheck size={13} /> Verified
                    </span>
                  </td>
                  <td>
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        user.status === "Suspended"
                          ? "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
                          : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                      }`}
                    >
                      {user.status || "Active"}
                    </span>
                  </td>
                  <td>
                    <button
                      onClick={() => toggleUserStatus(user.id)}
                      className="text-xs text-purple-600 hover:text-purple-700 font-semibold"
                    >
                      {user.status === "Suspended" ? "Reactivate" : "Suspend"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </WorkspaceLayout>
  );
}
