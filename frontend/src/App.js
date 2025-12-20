import React from "react";
import "./App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AppProvider, useApp } from "./context/AppContext";
import Header from "./components/Header";
import Navigation from "./components/Navigation";
import Dashboard from "./pages/Dashboard";
import Employees from "./pages/Employees";
import GoalSetting from "./pages/GoalSetting";
import MyGoals from "./pages/MyGoals";
import Reviews from "./pages/Reviews";
import Reports from "./pages/Reports";
import Reminders from "./pages/Reminders";
import AuditLog from "./pages/AuditLog";
import ReviewerDashboard from "./pages/ReviewerDashboard";
import CycleManagement from "./pages/CycleManagement";
import RoleManagement from "./pages/RoleManagement";
import PermissionConfig from "./pages/PermissionConfig";
import RatingConfig from "./pages/RatingConfig";
import HRDashboard from "./pages/HRDashboard";
import CalibrationManagement from "./pages/CalibrationManagement";
import BellCurveAnalytics from "./pages/BellCurveAnalytics";
import { Toaster } from "./components/ui/toaster";

const RoleBasedRedirect = () => {
  const { currentRole } = useApp();
  
  if (currentRole === 'Employee') {
    return <Navigate to="/my-goals" replace />;
  }
  return <Navigate to="/dashboard" replace />;
};

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-gray-50">
          <Header />
          <Navigation />
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <Routes>
              <Route path="/" element={<RoleBasedRedirect />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/hr-dashboard" element={<HRDashboard />} />
              <Route path="/reviewer-dashboard" element={<ReviewerDashboard />} />
              <Route path="/my-goals" element={<MyGoals />} />
              <Route path="/employees" element={<Employees />} />
              <Route path="/cycles" element={<CycleManagement />} />
              <Route path="/rating-config" element={<RatingConfig />} />
              <Route path="/calibration" element={<CalibrationManagement />} />
              <Route path="/analytics" element={<BellCurveAnalytics />} />
              <Route path="/goal-setting" element={<GoalSetting />} />
              <Route path="/reviews" element={<Reviews />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/reminders" element={<Reminders />} />
              <Route path="/audit" element={<AuditLog />} />
              <Route path="/role-management" element={<RoleManagement />} />
              <Route path="/permissions" element={<PermissionConfig />} />
            </Routes>
          </main>
          <Toaster />
        </div>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
