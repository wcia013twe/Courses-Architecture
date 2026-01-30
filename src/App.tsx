import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { CloudflareProtectedRoute } from "@/components/CloudflareProtectedRoute";
import { PlatformProvider } from "@/contexts/PlatformContext";
import { DashboardLayout } from "@/components/DashboardLayout";
import { AppUpdatePopup } from "@/components/AppUpdatePopup";
import Landing from "./pages/Landing";
import Onboarding from "./pages/Onboarding";
import Auth from "./pages/Auth";
import Lesson from "./pages/Lesson";
import NotFound from "./pages/NotFound";
import DashboardHome from "./pages/DashboardHome";
import ProfilePage from "./pages/ProfilePage";
import LeaderboardPage from "./pages/LeaderboardPage";
import CohortPathPage from "./pages/CohortPathPage";
import FeedPage from "./pages/FeedPage";
import Journal from "./pages/Journal";

import SettingsPage from "./pages/SettingsPage";
import LevelPage from "./pages/LevelPage";
import CertificationsPage from "./pages/CertificationsPage";
import LegalPage from "./pages/LegalPage";
import AdminReviewPage from "./pages/AdminReviewPage";
import AdminUsersPage from "./pages/AdminUsersPage";
import AdminStatsPage from "./pages/AdminStatsPage";
import AdminDebugPage from "./pages/AdminDebugPage";
import AdminAnnouncementsPage from "./pages/AdminAnnouncementsPage";
import { AdminRoute } from "./components/AdminRoute";
import { AdminBadge } from "./components/AdminBadge";
import { AdminViewProvider } from "./contexts/AdminViewContext";

const queryClient = new QueryClient();

// Wrapper component to ensure PlatformProvider wraps DashboardLayout correctly
function DashboardLayoutWithProvider() {
  return (
    <PlatformProvider>
      <DashboardLayout />
    </PlatformProvider>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AdminViewProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <AppUpdatePopup />

      {/* Environment & Admin Badges - Top left corner */}
      <div className="hidden md:flex fixed top-4 left-4 z-[9999] gap-2">
        {/* DEV Environment Badge - Shows on dev branch deployments and local dev */}
        {import.meta.env.MODE === 'development' && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-green-500/90 backdrop-blur-sm border border-green-400/50 shadow-lg">
            <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
            <span className="text-white font-bold text-sm tracking-wide">DEV</span>
          </div>
        )}

        {/* ADMIN Badge - Shows when user has admin privileges */}
        <AdminBadge />
      </div>

      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Landing />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/legal" element={<LegalPage />} />

          {/* Onboarding - protected but doesn't require onboarding to be completed */}
          <Route
            path="/onboarding"
            element={
              <CloudflareProtectedRoute requireOnboarding={false}>
                <Onboarding />
              </CloudflareProtectedRoute>
            }
          />

          {/* Protected routes with shared layout - require onboarding completed */}
          <Route element={<CloudflareProtectedRoute><DashboardLayoutWithProvider /></CloudflareProtectedRoute>}>
            <Route path="/dashboard" element={<DashboardHome />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/leaderboard" element={<LeaderboardPage />} />
            <Route path="/journey" element={<CohortPathPage />} />
            <Route path="/journal" element={<Journal />} />
            <Route path="/feed" element={<FeedPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/level/:levelId" element={<LevelPage />} />
            <Route path="/certifications" element={<CertificationsPage />} />

            {/* Admin Debug - No AdminRoute wrapper so anyone can access for troubleshooting */}
            <Route path="/admin/debug" element={<AdminDebugPage />} />

            {/* Admin routes - wrapped with AdminRoute authorization */}
            <Route path="/admin/review" element={<AdminRoute><AdminReviewPage /></AdminRoute>} />
            <Route path="/admin/users" element={<AdminRoute><AdminUsersPage /></AdminRoute>} />
            <Route path="/admin/stats" element={<AdminRoute><AdminStatsPage /></AdminRoute>} />
            <Route path="/admin/announcements" element={<AdminRoute><AdminAnnouncementsPage /></AdminRoute>} />
          </Route>

          {/* Lesson page with its own layout - require onboarding completed */}
          <Route
            path="/lesson/:levelId/:lessonId"
            element={
              <CloudflareProtectedRoute>
                <PlatformProvider>
                  <Lesson />
                </PlatformProvider>
              </CloudflareProtectedRoute>
            }
          />

          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
      </TooltipProvider>
    </AdminViewProvider>
  </QueryClientProvider>
);

export default App;
