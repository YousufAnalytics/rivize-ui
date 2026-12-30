import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import WorkspacePage from "./pages/WorkspacePage";
import "./App.css";
import AgencyLayout from "./layouts/AgencyLayout";
import DeliverablesPage from "./pages/DeliverablesPage";
import ClientsPage from "./pages/ClientsPage";
import ActivityPage from "./pages/ActivityPage";
import TeamPage from "./pages/TeamPage";
import { LandingPage } from "./pages/LandingPage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import ClientReviewRoom from "./pages/ClientReviewRoom";

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const token = localStorage.getItem("revise_token");
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/workspace"
          element={
            <ProtectedRoute>
              <WorkspacePage />
            </ProtectedRoute>
          }
        />

        {/* Public Client Room Route (must be above /:agencySlug) */}
        <Route path="/client-room/:token" element={<ClientReviewRoom />} />

        {/* Agency Workspace Routes */}
        <Route
          path="/:agencySlug"
          element={
            <AgencyLayout changesCount={0}>
              <DeliverablesPage />
            </AgencyLayout>
          }
        />
        <Route
          path="/:agencySlug/clients"
          element={
            <AgencyLayout changesCount={0}>
              <ClientsPage />
            </AgencyLayout>
          }
        />
        <Route
          path="/:agencySlug/activity"
          element={
            <AgencyLayout changesCount={0}>
              <ActivityPage />
            </AgencyLayout>
          }
        />
        <Route
          path="/:agencySlug/team"
          element={
            <AgencyLayout changesCount={0}>
              <TeamPage />
            </AgencyLayout>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
