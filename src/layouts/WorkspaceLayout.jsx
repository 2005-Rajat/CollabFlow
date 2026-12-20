import React, { useState, useEffect } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  BarChart3,
  Bell,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  UserRound,
  Users,
  X,
  Sparkles,
  Send,
  Tag,
  CircleDollarSign,
  Database,
  Check,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useAppContext } from "../context/AppContext";
import HumanAvatar from "../components/HumanAvatar";
import BrandLogo from "../components/BrandLogo";

const brandNavigation = [
  ["Dashboard", "/brand/dashboard", LayoutDashboard],
  ["Campaigns", "/brand/campaigns", Megaphone],
  ["Calendar", "/brand/calendar", Calendar],
  ["Discover Influencers", "/brand/influencers", Users],
  ["AI Campaign Assistant", "/brand/ai-assistant", Sparkles],
  ["Collaboration Requests", "/brand/requests", Send],
  ["Deliverables", "/brand/deliverables", ClipboardCheck],
  ["Coupons & Orders", "/brand/coupons", Tag],
  ["Analytics & Reports", "/brand/analytics", BarChart3],
];

const influencerNavigation = [
  ["Dashboard", "/influencer/dashboard", LayoutDashboard],
  ["Campaign Opportunities", "/influencer/campaigns", Megaphone],
  ["My Deliverables", "/influencer/deliverables", ClipboardCheck],
  ["Coupons & Earnings", "/influencer/earnings", CircleDollarSign],
  ["Profile", "/influencer/profile", UserRound],
  ["Notifications", "/influencer/notifications", Bell],
];

const adminNavigation = [
  ["Platform Overview", "/admin/dashboard", LayoutDashboard],
  ["Users", "/admin/users", Users],
  ["Campaigns", "/admin/campaigns", Megaphone],
  ["Data Sources & Reports", "/admin/analytics", Database],
];

export default function WorkspaceLayout({ children, area = "brand" }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, logout, switchDemoRole } = useAuth();
  const { notifications, markAllNotificationsRead } = useAppContext();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem("collabflow-sidebar") === "collapsed");
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [isDark, setIsDark] = useState(() => {
    return localStorage.getItem("collabflow-theme") === "dark";
  });

  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    if (isDark) {
      document.body.classList.add("dark-mode");
      document.documentElement.classList.add("dark");
      localStorage.setItem("collabflow-theme", "dark");
    } else {
      document.body.classList.remove("dark-mode");
      document.documentElement.classList.remove("dark");
      localStorage.setItem("collabflow-theme", "light");
    }
  }, [isDark]);

  const toggleTheme = () => setIsDark((prev) => !prev);

  const navigation =
    area === "brand"
      ? brandNavigation
      : area === "influencer"
        ? influencerNavigation
        : adminNavigation;

  const roleLabel =
    area === "brand"
      ? "Brand workspace"
      : area === "influencer"
        ? "Creator workspace"
        : "Admin workspace";

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const handleSearchSubmit = (e) => {
    if (e.key === "Enter" && query.trim()) {
      if (area === "brand") {
        navigate(`/brand/influencers?search=${encodeURIComponent(query.trim())}`);
      }
    }
  };

  return (
    <div className={`workspace-shell ${isDark ? "dark-theme" : ""} ${collapsed ? "sidebar-collapsed" : ""}`}>
      {/* Sidebar */}
      <aside className={`workspace-sidebar ${mobileOpen ? "is-open" : ""}`}>
        <div className="workspace-logo-row">
          <Link
            to="/"
            className="inline-flex items-center"
            onClick={() => setMobileOpen(false)}
            aria-label="CollabFlow Home"
          >
            <BrandLogo variant={collapsed ? "icon-only" : "full"} size={collapsed ? "xs" : "sm"} theme={isDark ? "dark" : "light"} />
          </Link>
          <button
            className="mobile-close"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
          >
            <X size={19} />
          </button>
          <button className="sidebar-collapse" onClick={() => setCollapsed((value) => { const next = !value; localStorage.setItem("collabflow-sidebar", next ? "collapsed" : "expanded"); return next; })} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} title={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
            {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
          </button>
        </div>

        <p className="workspace-caption">{roleLabel}</p>

        <nav className="workspace-nav">
          <p className="nav-section-label">Workspace</p>
          {navigation.map(([label, path, Icon]) => (
            <NavLink
              key={path}
              to={path}
              title={collapsed ? label : undefined}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `workspace-nav-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={18} />
          <span>{label}</span>
            </NavLink>
          ))}

        </nav>

        {/* User Card in Sidebar */}
        <div className="workspace-account-bottom">
        <NavLink to={`/${area}/settings`} title={collapsed ? "Settings" : undefined} onClick={() => setMobileOpen(false)} className={({ isActive }) => `workspace-nav-link ${isActive ? "active" : ""}`}><Settings size={18} /><span>Settings</span></NavLink>
        <button title={collapsed ? "Sign out" : undefined} className="workspace-nav-link logout-link text-slate-500 hover:text-rose-600" onClick={handleLogout}><LogOut size={18} /><span>Sign out</span></button>
        <div className="workspace-user-card" title={collapsed ? `${currentUser?.name} · ${currentUser?.email}` : undefined}>
          <HumanAvatar
            src={currentUser?.avatar}
            name={currentUser?.name}
            size={36}
            rounded="50%"
          />
          <div className="min-w-0">
            <strong>{currentUser?.name}</strong>
            <span>{currentUser?.role?.toLowerCase()} · {currentUser?.email}</span>
          </div>
        </div>
        </div>
      </aside>

      {mobileOpen && (
        <button
          className="sidebar-scrim"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
        />
      )}

      {/* Main Surface */}
      <div className="workspace-main">
        {/* Topbar */}
        <header className="workspace-topbar">
          <div className="workspace-topbar-inner">
            <div className="flex items-center gap-3">
              <button
                className="mobile-menu"
                onClick={() => setMobileOpen(true)}
                aria-label="Open menu"
              >
                <Menu size={21} />
              </button>
              <div className="md:hidden">
                <BrandLogo size="xs" theme={isDark ? "dark" : "light"} />
              </div>
            </div>

            <div className="topbar-search">
              <Search size={18} className="flex-shrink-0 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleSearchSubmit}
                placeholder="Search campaigns, creators…"
              />
            </div>

            <div className="topbar-actions">
              {/* Quick Persona & Workspace Switcher */}
              <div className="hidden sm:flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/90 rounded-xl border border-slate-200 dark:border-slate-700/60 text-xs font-medium">
                <button
                  type="button"
                  onClick={() => {
                    switchDemoRole("brand");
                    navigate("/brand/dashboard");
                  }}
                  className={`px-2.5 py-1 rounded-lg transition-all text-xs flex items-center gap-1 ${
                    area === "brand"
                      ? "bg-purple-600 text-white font-semibold shadow-sm"
                      : "text-slate-600 dark:text-slate-300 hover:text-purple-600 dark:hover:text-purple-400"
                  }`}
                  title="Switch to Brand Dashboard (Rajat Sharma)"
                >
                  <span>🏢 Brand</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    switchDemoRole("influencer");
                    navigate("/influencer/dashboard");
                  }}
                  className={`px-2.5 py-1 rounded-lg transition-all text-xs flex items-center gap-1 ${
                    area === "influencer"
                      ? "bg-purple-600 text-white font-semibold shadow-sm"
                      : "text-slate-600 dark:text-slate-300 hover:text-purple-600 dark:hover:text-purple-400"
                  }`}
                  title="Switch to Creator Dashboard (Aarav Mehta)"
                >
                  <span>🎨 Creator</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    switchDemoRole("admin");
                    navigate("/admin/dashboard");
                  }}
                  className={`px-2.5 py-1 rounded-lg transition-all text-xs flex items-center gap-1 ${
                    area === "admin"
                      ? "bg-purple-600 text-white font-semibold shadow-sm"
                      : "text-slate-600 dark:text-slate-300 hover:text-purple-600 dark:hover:text-purple-400"
                  }`}
                  title="Switch to Admin Console (Admin User)"
                >
                  <span>🛡️ Admin</span>
                </button>
              </div>

              {/* Dark Mode Toggle */}
              <button
                onClick={toggleTheme}
                className="icon-button p-2 text-slate-500 hover:text-slate-800"
                title={isDark ? "Switch to light mode" : "Switch to dark mode"}
                aria-label="Toggle color mode"
              >
                {isDark ? <Sun size={18} className="text-amber-400" /> : <Moon size={18} />}
              </button>

              {/* Notifications Center */}
              <div className="relative">
                <button
                  className="icon-button relative"
                  aria-label="Notifications"
                  onClick={() => setNotificationsOpen((prev) => !prev)}
                >
                  <Bell size={18} />
                  {unreadCount > 0 && <i />}
                </button>

                {notificationsOpen && (
                  <div className="absolute right-0 top-full mt-3 w-80 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl shadow-xl shadow-slate-900/10 p-3 z-50">
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 dark:border-slate-800">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                        Notifications {unreadCount > 0 && `(${unreadCount})`}
                      </span>
                      <button
                        onClick={markAllNotificationsRead}
                        className="text-[10px] text-purple-600 dark:text-purple-400 font-semibold cursor-pointer hover:underline"
                      >
                        Mark all read
                      </button>
                    </div>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {notifications.map((item) => (
                        <div
                          key={item.id}
                          className={`p-2 rounded-lg text-xs transition-colors ${item.unread
                              ? "bg-purple-50/70 dark:bg-purple-950/40"
                              : "hover:bg-slate-50 dark:hover:bg-slate-800/60"
                            }`}
                        >
                          <strong className="block text-slate-900 dark:text-slate-100 font-semibold text-[11px] mb-0.5">
                            {item.title}
                          </strong>
                          <p className="text-slate-500 dark:text-slate-400 text-[11px] leading-tight mb-1">
                            {item.message}
                          </p>
                          <small className="text-slate-400 text-[9px]">{item.time}</small>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Profile Menu Trigger */}
              <div className="profile-wrap">
                <button
                  className="profile-trigger"
                  onClick={() => setProfileOpen((open) => !open)}
                >
                  <HumanAvatar
                    src={currentUser?.avatar || "/images/about/student-dev.jpg"}
                    name={currentUser?.name || "Rajat Sharma"}
                    size={34}
                    rounded="50%"
                  />
                  <span className="profile-copy">
                    <strong>{currentUser?.name || "Rajat Sharma"}</strong>
                    <small>{area === "brand" ? "Brand Admin" : roleLabel}</small>
                  </span>
                  <ChevronDown size={16} />
                </button>

                {profileOpen && (
                  <div className="profile-menu">
                    <div className="px-3 py-1.5 border-b border-slate-100 dark:border-slate-800 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Switch Demo Persona
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        switchDemoRole("brand");
                        navigate("/brand/dashboard");
                      }}
                      className={area === "brand" ? "font-bold text-purple-600 dark:text-purple-400" : ""}
                    >
                      🏢 Brand: Rajat Sharma
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        switchDemoRole("influencer");
                        navigate("/influencer/dashboard");
                      }}
                      className={area === "influencer" ? "font-bold text-purple-600 dark:text-purple-400" : ""}
                    >
                      🎨 Creator: Aarav Mehta
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        switchDemoRole("admin");
                        navigate("/admin/dashboard");
                      }}
                      className={area === "admin" ? "font-bold text-purple-600 dark:text-purple-400" : ""}
                    >
                      🛡️ Admin: Admin User
                    </button>
                    <div className="border-t border-slate-100 dark:border-slate-800 my-1" />
                    <button onClick={() => {
                      setProfileOpen(false);
                      navigate(`/${area}/settings`);
                    }}>
                      <UserRound size={15} /> Your profile
                    </button>
                    <button onClick={() => {
                      setProfileOpen(false);
                      navigate(`/${area}/settings`);
                    }}>
                      <Settings size={15} /> Settings
                    </button>
                    <button
                      onClick={handleLogout}
                      className="text-rose-600 hover:text-rose-700"
                    >
                      <LogOut size={15} /> Sign out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Content area */}
        <main className="workspace-content">{children}</main>
      </div>
    </div>
  );
}
