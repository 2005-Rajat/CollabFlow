import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import LandingPage from "./pages/auth/LandingPage";
import ProtectedRoute from "./components/ProtectedRoute";

// Every other page loads only when it's visited, so the first load stays fast.
const LoginPage = lazy(() => import("./pages/auth/LoginPage"));
const NotFound = lazy(() => import("./pages/shared/NotFound"));

const BrandDashboard = lazy(() => import("./pages/brand/BrandDashboard"));
const InfluencersPage = lazy(() => import("./pages/brand/Influencers"));
const InfluencerProfilePage = lazy(() => import("./pages/brand/InfluencerProfile"));
const CampaignsPage = lazy(() => import("./pages/brand/Campaigns"));
const CreateCampaignPage = lazy(() => import("./pages/brand/CreateCampaign"));
const CampaignDetailsPage = lazy(() => import("./pages/brand/CampaignDetails"));
const DeliverablesPage = lazy(() => import("./pages/brand/Deliverables"));
const CampaignCalendar = lazy(() => import("./pages/brand/CampaignCalendar"));
const AnalyticsPage = lazy(() => import("./pages/brand/Analytics"));
const SettingsPage = lazy(() => import("./pages/brand/Settings"));
const RequestsPage = lazy(() => import("./pages/brand/Requests"));
const CouponsPage = lazy(() => import("./pages/brand/Coupons"));
const AIAssistantPage = lazy(() => import("./pages/brand/AIAssistant"));
const BrandNotificationsPage = lazy(() => import("./pages/brand/Notifications"));
const InfluencerDashboard = lazy(() => import("./pages/influencer/InfluencerDashboard"));
const InfluencerCampaigns = lazy(() => import("./pages/influencer/InfluencerCampaigns"));
const InfluencerDeliverables = lazy(() => import("./pages/influencer/InfluencerDeliverables"));
const InfluencerEarnings = lazy(() => import("./pages/influencer/Earnings"));
const InfluencerProfile = lazy(() => import("./pages/influencer/InfluencerProfile"));
const InfluencerNotifications = lazy(() => import("./pages/influencer/InfluencerNotifications"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminUsers = lazy(() => import("./pages/admin/AdminUsers"));
const AdminCampaigns = lazy(() => import("./pages/admin/AdminCampaigns"));
const AdminAnalytics = lazy(() => import("./pages/admin/AdminAnalytics"));

function PageLoader() {
  return (
    <div className="min-h-screen grid place-items-center" style={{ background: "#050719" }} role="status" aria-label="Loading">
      <div
        style={{
          width: 42,
          height: 42,
          borderRadius: "50%",
          border: "3px solid rgba(139,124,255,.25)",
          borderTopColor: "#8b7cff",
          animation: "cfspin .8s linear infinite",
        }}
      />
      <style>{"@keyframes cfspin{to{transform:rotate(360deg)}}"}</style>
    </div>
  );
}

const brand = (el) => <ProtectedRoute role="brand">{el}</ProtectedRoute>;
const creator = (el) => <ProtectedRoute role="influencer">{el}</ProtectedRoute>;
const admin = (el) => <ProtectedRoute role="admin">{el}</ProtectedRoute>;

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Brand workspace */}
          <Route path="/brand/dashboard" element={brand(<BrandDashboard />)} />
          <Route path="/brand/influencers" element={brand(<InfluencersPage />)} />
          <Route path="/brand/influencers/:id" element={brand(<InfluencerProfilePage />)} />
          <Route path="/brand/campaigns" element={brand(<CampaignsPage />)} />
          <Route path="/brand/campaigns/create" element={brand(<CreateCampaignPage />)} />
          <Route path="/brand/campaigns/:id" element={brand(<CampaignDetailsPage />)} />
          <Route path="/brand/deliverables" element={brand(<DeliverablesPage />)} />
          <Route path="/brand/calendar" element={brand(<CampaignCalendar />)} />
          <Route path="/brand/analytics" element={brand(<AnalyticsPage />)} />
          <Route path="/brand/requests" element={brand(<RequestsPage />)} />
          <Route path="/brand/coupons" element={brand(<CouponsPage />)} />
          <Route path="/brand/ai-assistant" element={brand(<AIAssistantPage />)} />
          <Route path="/brand/notifications" element={brand(<BrandNotificationsPage />)} />
          <Route path="/brand/settings" element={brand(<SettingsPage />)} />

          {/* Creator workspace */}
          <Route path="/influencer/dashboard" element={creator(<InfluencerDashboard />)} />
          <Route path="/influencer/campaigns" element={creator(<InfluencerCampaigns />)} />
          <Route path="/influencer/deliverables" element={creator(<InfluencerDeliverables />)} />
          <Route path="/influencer/earnings" element={creator(<InfluencerEarnings />)} />
          <Route path="/influencer/profile" element={creator(<InfluencerProfile />)} />
          <Route path="/influencer/notifications" element={creator(<InfluencerNotifications />)} />
          <Route path="/influencer/settings" element={creator(<SettingsPage area="influencer" />)} />

          {/* Admin workspace */}
          <Route path="/admin/dashboard" element={admin(<AdminDashboard />)} />
          <Route path="/admin/users" element={admin(<AdminUsers />)} />
          <Route path="/admin/campaigns" element={admin(<AdminCampaigns />)} />
          <Route path="/admin/analytics" element={admin(<AdminAnalytics />)} />
          <Route path="/admin/settings" element={admin(<SettingsPage area="admin" />)} />

          {/* Friendly 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}