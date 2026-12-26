import { Suspense, lazy, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Loader } from '../components/common/Loader';
import { ProtectedRoute } from '../components/auth/ProtectedRoute';
import { AdminRoute } from '../components/auth/AdminRoute';
import { DashboardLayout } from '../components/layout/DashboardLayout';

const HomePage = lazy(() => import('../pages/public/HomePage').then((m) => ({ default: m.HomePage })));
const BrowseSchemesPage = lazy(() =>
  import('../pages/public/BrowseSchemesPage').then((m) => ({ default: m.BrowseSchemesPage }))
);
const SchemeDetailsPage = lazy(() =>
  import('../pages/public/SchemeDetailsPage').then((m) => ({ default: m.SchemeDetailsPage }))
);
const AboutPage = lazy(() => import('../pages/public/AboutPage').then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() =>
  import('../pages/public/ContactPage').then((m) => ({ default: m.ContactPage }))
);

const LoginPage = lazy(() => import('../pages/auth/LoginPage').then((m) => ({ default: m.LoginPage })));
const SignupPage = lazy(() => import('../pages/auth/SignupPage').then((m) => ({ default: m.SignupPage })));
const ForgotPasswordPage = lazy(() =>
  import('../pages/auth/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage }))
);

const DashboardPage = lazy(() =>
  import('../pages/user/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const MyProfilePage = lazy(() =>
  import('../pages/user/MyProfilePage').then((m) => ({ default: m.MyProfilePage }))
);
const CompleteProfilePage = lazy(() =>
  import('../pages/user/CompleteProfilePage').then((m) => ({ default: m.CompleteProfilePage }))
);
const RecommendedSchemesPage = lazy(() =>
  import('../pages/user/RecommendedSchemesPage').then((m) => ({ default: m.RecommendedSchemesPage }))
);
const SavedSchemesPage = lazy(() =>
  import('../pages/user/SavedSchemesPage').then((m) => ({ default: m.SavedSchemesPage }))
);
const CompareSchemesPage = lazy(() =>
  import('../pages/user/CompareSchemesPage').then((m) => ({ default: m.CompareSchemesPage }))
);
const ApplicationTrackerPage = lazy(() =>
  import('../pages/user/ApplicationTrackerPage').then((m) => ({ default: m.ApplicationTrackerPage }))
);
const NotificationsPage = lazy(() =>
  import('../pages/user/NotificationsPage').then((m) => ({ default: m.NotificationsPage }))
);
const AssistantPage = lazy(() =>
  import('../pages/user/AssistantPage').then((m) => ({ default: m.AssistantPage }))
);
const SettingsPage = lazy(() =>
  import('../pages/user/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);

const AdminDashboardPage = lazy(() =>
  import('../pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);

function ScrollToTop() {
  const { pathname, hash, search } = useLocation();

  useEffect(() => {
    if (hash) return;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash, search]);

  return null;
}

export function AppRoutes() {
  return (
    <Suspense fallback={<Loader fullScreen />}>
      <ScrollToTop />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/schemes" element={<BrowseSchemesPage />} />
        <Route path="/schemes/:id" element={<SchemeDetailsPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />

        {/* Auth Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        {/* Protected User Dashboard Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="profile" element={<MyProfilePage />} />
          <Route path="complete-profile" element={<CompleteProfilePage />} />
          <Route path="recommended" element={<RecommendedSchemesPage />} />
          <Route path="saved" element={<SavedSchemesPage />} />
          <Route path="compare" element={<CompareSchemesPage />} />
          <Route path="applications" element={<ApplicationTrackerPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="assistant" element={<AssistantPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>

        {/* Protected Admin Route */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboardPage />
            </AdminRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
