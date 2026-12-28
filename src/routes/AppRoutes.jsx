import { Suspense, lazy, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Loader } from '../components/common/Loader';
import { ProtectedRoute } from '../components/auth/ProtectedRoute';
import { DashboardLayout } from '../components/layout/DashboardLayout';

const HomePage = lazy(() => import('../pages/public/HomePage').then((m) => ({ default: m.HomePage })));
const BrowseSchemesPage = lazy(() =>
  import('../pages/public/BrowseSchemesPage').then((m) => ({ default: m.BrowseSchemesPage }))
);
const SchemeDetailsPage = lazy(() =>
  import('../pages/public/SchemeDetailsPage').then((m) => ({ default: m.SchemeDetailsPage }))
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
const RecommendedSchemesPage = lazy(() =>
  import('../pages/user/RecommendedSchemesPage').then((m) => ({ default: m.RecommendedSchemesPage }))
);
const SavedSchemesPage = lazy(() =>
  import('../pages/user/SavedSchemesPage').then((m) => ({ default: m.SavedSchemesPage }))
);
const AssistantPage = lazy(() =>
  import('../pages/user/AssistantPage').then((m) => ({ default: m.AssistantPage }))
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

        {/* Auth Routes (Citizen Only) */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        {/* Protected Citizen Profile Routes */}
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
          <Route path="recommended" element={<RecommendedSchemesPage />} />
          <Route path="saved" element={<SavedSchemesPage />} />
          <Route path="assistant" element={<AssistantPage />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
