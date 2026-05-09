import { Navigate, Route, Routes } from "react-router-dom";

import { AuthedLayout } from "./layout/AuthedLayout";
import { RequireAuth } from "./auth/RequireAuth";
import { LoginPage } from "../pages/LoginPage";
import { SignupPage } from "../pages/SignupPage";
import { DashboardPage } from "../pages/DashboardPage";
import { PetsPage } from "../pages/PetsPage";
import { PetDetailPage } from "../pages/PetDetailPage";
import { PetNewPage } from "../pages/PetNewPage";
import { RazaExplorerPage } from "../pages/RazaExplorerPage";
import { NotFoundPage } from "../pages/NotFoundPage";

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/app/dashboard" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      <Route
        path="/app"
        element={
          <RequireAuth>
            <AuthedLayout />
          </RequireAuth>
        }
      >
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="pets" element={<PetsPage />} />
        <Route path="pets/new" element={<PetNewPage />} />
        <Route path="pets/:petId" element={<PetDetailPage />} />
        <Route path="razas" element={<RazaExplorerPage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

