import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from './components/ui/sonner';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';

// Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import Dashboard from './pages/Dashboard';
import MembersList from './pages/Members/MembersList';
import AddMember from './pages/Members/AddMember';
import DisciplinaryList from './pages/Disciplinary/DisciplinaryList';
import InventoryList from './pages/Inventory/InventoryList';
import NoticeBoard from './pages/Notices/NoticeBoard';
import DocumentRepository from './pages/Documents/DocumentRepository';
import UserManagement from './pages/Users/UserManagement';
import TreasuryPage from './pages/Treasury/TreasuryPage';
import ContributionsPage from './pages/Contributions/ContributionsPage';
import AttendancePage from './pages/Attendance/AttendancePage';
import AdminPanel from './pages/Admin/AdminPanel';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading, hasRole } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#F7931E]/30 border-t-[#F7931E] rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !hasRole(allowedRoles)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

// Public Route Component (redirect if authenticated)
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-12 h-12 border-4 border-[#F7931E]/30 border-t-[#F7931E] rounded-full animate-spin" />
      </div>
    );
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />

      {/* Protected Routes */}
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      
      {/* Members */}
      <Route path="/members" element={<ProtectedRoute><MembersList /></ProtectedRoute>} />
      <Route
        path="/members/add"
        element={
          <ProtectedRoute allowedRoles={['super_admin', 'secretary', 'chairperson']}>
            <AddMember />
          </ProtectedRoute>
        }
      />

      {/* Disciplinary */}
      <Route path="/disciplinary" element={<ProtectedRoute><DisciplinaryList /></ProtectedRoute>} />

      {/* Inventory */}
      <Route path="/inventory" element={<ProtectedRoute><InventoryList /></ProtectedRoute>} />

      {/* Notices */}
      <Route path="/notices" element={<ProtectedRoute><NoticeBoard /></ProtectedRoute>} />

      {/* Documents */}
      <Route path="/documents" element={<ProtectedRoute><DocumentRepository /></ProtectedRoute>} />

      {/* Treasury */}
      <Route path="/treasury" element={<ProtectedRoute><TreasuryPage /></ProtectedRoute>} />

      {/* Contributions */}
      <Route path="/contributions" element={<ProtectedRoute><ContributionsPage /></ProtectedRoute>} />

      {/* Attendance */}
      <Route path="/attendance" element={<ProtectedRoute><AttendancePage /></ProtectedRoute>} />

      {/* User Management */}
      <Route path="/users" element={<ProtectedRoute><UserManagement /></ProtectedRoute>} />

      {/* Admin Panel - Super Admin Only */}
      <Route 
        path="/admin" 
        element={
          <ProtectedRoute allowedRoles={['super_admin']}>
            <AdminPanel />
          </ProtectedRoute>
        } 
      />

      {/* Default Routes */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
          <Toaster position="top-right" richColors closeButton />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
