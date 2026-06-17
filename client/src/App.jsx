import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import PublicSearch from './pages/PublicSearch';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './components/DashboardLayout';
import CitizenDashboard from './pages/citizen/Dashboard';
import RegisterLand from './pages/citizen/RegisterLand';
import MyLands from './pages/citizen/MyLands';
import OfficerDashboard from './pages/officer/Dashboard';
import PendingReviews from './pages/officer/PendingReviews';
import AdminDashboard from './pages/admin/Dashboard';

const App = () => {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Navigate to="/search" />} />
          <Route path="/search" element={<PublicSearch />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Citizen Dashboard */}
          <Route 
            path="/dashboard/citizen" 
            element={
              <ProtectedRoute allowedRoles={['citizen']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<CitizenDashboard />} />
            <Route path="my-lands" element={<MyLands />} />
            <Route path="register-land" element={<RegisterLand />} />
            <Route path="transfers" element={<div>Ownership Transfers...</div>} />
            <Route path="disputes" element={<div>Legal Disputes...</div>} />
          </Route>

          {/* Officer Dashboard */}
          <Route 
            path="/dashboard/officer" 
            element={
              <ProtectedRoute allowedRoles={['officer']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<OfficerDashboard />} />
            <Route path="pending" element={<PendingReviews />} />
            <Route path="approved" element={<div>Approved Lands...</div>} />
            <Route path="transfers" element={<div>Review Transfers...</div>} />
            <Route path="disputes" element={<div>Review Disputes...</div>} />
          </Route>

          {/* Admin Dashboard */}
          <Route 
            path="/dashboard/admin" 
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="users" element={<div>User Management...</div>} />
            <Route path="fraud" element={<div>Fraud Alerts Monitor...</div>} />
            <Route path="reports" element={<div>System Reports...</div>} />
            <Route path="activity" element={<div>Full Activity Logs...</div>} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
};

export default App;
