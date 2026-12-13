import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { DashboardLayout } from './components/DashboardLayout';
import { AppDataProvider } from './context/AppDataContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LandingPage } from './pages/LandingPage';

const AdminDashboardPage = lazy(() =>
  import('./pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const BrowseItemsPage = lazy(() =>
  import('./pages/BrowseItemsPage').then((m) => ({ default: m.BrowseItemsPage }))
);
const CampusMapPage = lazy(() =>
  import('./pages/CampusMapPage').then((m) => ({ default: m.CampusMapPage }))
);
const DashboardOverviewPage = lazy(() =>
  import('./pages/DashboardOverviewPage').then((m) => ({ default: m.DashboardOverviewPage }))
);
const ForgotPasswordPage = lazy(() =>
  import('./pages/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage }))
);
const ItemDetailsPage = lazy(() =>
  import('./pages/ItemDetailsPage').then((m) => ({ default: m.ItemDetailsPage }))
);
const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const MessagesPage = lazy(() =>
  import('./pages/MessagesPage').then((m) => ({ default: m.MessagesPage }))
);
const MyReportsPage = lazy(() =>
  import('./pages/MyReportsPage').then((m) => ({ default: m.MyReportsPage }))
);
const NotificationsPage = lazy(() =>
  import('./pages/NotificationsPage').then((m) => ({ default: m.NotificationsPage }))
);
const ProfileSettingsPage = lazy(() =>
  import('./pages/ProfileSettingsPage').then((m) => ({ default: m.ProfileSettingsPage }))
);
const RecoveryRequestsPage = lazy(() =>
  import('./pages/RecoveryRequestsPage').then((m) => ({ default: m.RecoveryRequestsPage }))
);
const RegisterPage = lazy(() =>
  import('./pages/RegisterPage').then((m) => ({ default: m.RegisterPage }))
);
const ReportItemPage = lazy(() =>
  import('./pages/ReportItemPage').then((m) => ({ default: m.ReportItemPage }))
);
const ResetPasswordPage = lazy(() =>
  import('./pages/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage }))
);
const SavedItemsPage = lazy(() =>
  import('./pages/SavedItemsPage').then((m) => ({ default: m.SavedItemsPage }))
);
const SmartMatchesPage = lazy(() =>
  import('./pages/SmartMatchesPage').then((m) => ({ default: m.SmartMatchesPage }))
);
const VerifyEmailPage = lazy(() =>
  import('./pages/VerifyEmailPage').then((m) => ({ default: m.VerifyEmailPage }))
);

function PageLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-[#F8FAFC]">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#4F46E5] border-t-transparent" />
    </div>
  );
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

export function App() {
  return (
    <AuthProvider>
      <AppDataProvider>
        <BrowserRouter>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/verify-email" element={<VerifyEmailPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/browse" element={<BrowseItemsPage standalone />} />
              <Route path="/items/:id" element={<ItemDetailsPage />} />
              <Route
                path="/report/lost"
                element={<ReportItemPage key="public-lost" defaultType="lost" standalone />}
              />
              <Route
                path="/report/found"
                element={<ReportItemPage key="public-found" defaultType="found" standalone />}
              />

              {/* Protected Student & Admin Dashboard */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<DashboardOverviewPage />} />
                <Route path="browse" element={<BrowseItemsPage />} />
                <Route path="campus-map" element={<CampusMapPage />} />
                <Route
                  path="report/lost"
                  element={<ReportItemPage key="dash-lost" defaultType="lost" />}
                />
                <Route
                  path="report/found"
                  element={<ReportItemPage key="dash-found" defaultType="found" />}
                />
                <Route path="matches" element={<SmartMatchesPage />} />
                <Route path="my-reports" element={<MyReportsPage />} />
                <Route path="requests" element={<RecoveryRequestsPage />} />
                <Route path="messages" element={<MessagesPage />} />
                <Route path="notifications" element={<NotificationsPage />} />
                <Route path="saved" element={<SavedItemsPage />} />
                <Route
                  path="profile"
                  element={<ProfileSettingsPage mode="profile" />}
                />
                <Route
                  path="settings"
                  element={<ProfileSettingsPage mode="settings" />}
                />
                <Route
                  path="admin"
                  element={
                    <AdminRoute>
                      <AdminDashboardPage />
                    </AdminRoute>
                  }
                />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AppDataProvider>
    </AuthProvider>
  );
}

export default App;
