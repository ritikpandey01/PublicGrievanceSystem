import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import CitizenSignup from "./pages/CitizenSignup";
import AdminSignup from "./pages/AdminSignup";
import CitizenDashboard from "./pages/CitizenDashboard";
import SuperAdminDashboard from "./pages/SuperAdminDashboard";
import DeptAdminDashboard from "./pages/DeptAdminDashboard";
import CommandCenter from "./pages/CommandCenter";
import AllComplaints from "./pages/AllComplaints";
import ModelAccuracy from "./pages/ModelAccuracy";
import FlaggedUsers from "./pages/FlaggedUsers";
import AdminVerification from "./pages/AdminVerification";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const ProtectedRoute: React.FC<{ children: React.ReactNode; roles?: string[] }> = ({ children, roles }) => {
  const { user, userRole, loading, profile } = useAuth();
  if (loading) return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-muted-foreground text-sm">Loading...</p>
      </div>
    </div>
  );
  if (!user) return <Navigate to="/login" replace />;
  if (roles && userRole && !roles.includes(userRole)) return <Navigate to="/" replace />;
  if (userRole === 'dept_admin' && !profile?.is_verified) return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="glass-card p-8 max-w-md text-center">
        <div className="w-16 h-16 rounded-full bg-warning/10 border border-warning/30 flex items-center justify-center mx-auto mb-4">
          <span className="text-3xl">⏳</span>
        </div>
        <h2 className="text-xl font-bold mb-2">Awaiting Verification</h2>
        <p className="text-muted-foreground text-sm">Your department admin account is pending Super Admin approval. Please check back later.</p>
      </div>
    </div>
  );
  return <>{children}</>;
};

const AppRoutes = () => {
  const { user, userRole } = useAuth();
  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to={
        userRole === 'super_admin' ? '/admin/command-center' :
        userRole === 'dept_admin' ? '/dept-admin' :
        '/citizen'
      } replace /> : <Landing />} />
      <Route path="/login" element={!user ? <Login /> : <Navigate to="/" replace />} />
      <Route path="/signup/citizen" element={!user ? <CitizenSignup /> : <Navigate to="/" replace />} />
      <Route path="/signup/admin" element={!user ? <AdminSignup /> : <Navigate to="/" replace />} />
      
      {/* Citizen Routes */}
      <Route path="/citizen" element={<ProtectedRoute roles={['citizen']}><CitizenDashboard /></ProtectedRoute>} />
      
      {/* Super Admin Routes */}
      <Route path="/admin" element={<ProtectedRoute roles={['super_admin']}><SuperAdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/command-center" element={<ProtectedRoute roles={['super_admin']}><CommandCenter /></ProtectedRoute>} />
      <Route path="/admin/complaints" element={<ProtectedRoute roles={['super_admin']}><AllComplaints /></ProtectedRoute>} />
      <Route path="/admin/accuracy" element={<ProtectedRoute roles={['super_admin']}><ModelAccuracy /></ProtectedRoute>} />
      <Route path="/admin/flagged" element={<ProtectedRoute roles={['super_admin']}><FlaggedUsers /></ProtectedRoute>} />
      <Route path="/admin/verify" element={<ProtectedRoute roles={['super_admin']}><AdminVerification /></ProtectedRoute>} />
      
      {/* Dept Admin Routes */}
      <Route path="/dept-admin" element={<ProtectedRoute roles={['dept_admin']}><DeptAdminDashboard /></ProtectedRoute>} />
      <Route path="/dept-admin/complaints" element={<ProtectedRoute roles={['dept_admin']}><AllComplaints /></ProtectedRoute>} />
      <Route path="/dept-admin/accuracy" element={<ProtectedRoute roles={['dept_admin']}><ModelAccuracy /></ProtectedRoute>} />
      
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
