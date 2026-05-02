import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { 
  LayoutDashboard, FileText, CheckSquare, Flag, Shield, 
  LogOut, Building2, ChevronRight, Settings
} from 'lucide-react';

interface SidebarLink {
  label: string;
  href: string;
  icon: React.ElementType;
}

const AdminLayout: React.FC<{ children: React.ReactNode; title: string }> = ({ children, title }) => {
  const { profile, userRole, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const superAdminLinks: SidebarLink[] = [
    { label: 'Command Center', href: '/admin/command-center', icon: LayoutDashboard },
    { label: 'All Complaints', href: '/admin/complaints', icon: FileText },
    { label: 'Triage Success', href: '/admin/accuracy', icon: CheckSquare },
    { label: 'Flagged Users', href: '/admin/flagged', icon: Flag },
    { label: 'Verify Admins', href: '/admin/verify', icon: Shield },
  ];

  const deptAdminLinks: SidebarLink[] = [
    { label: 'Dashboard', href: '/dept-admin', icon: LayoutDashboard },
    { label: 'Complaints', href: '/dept-admin/complaints', icon: FileText },
    { label: 'Triage Success', href: '/dept-admin/accuracy', icon: CheckSquare },
  ];

  const links = userRole === 'super_admin' ? superAdminLinks : deptAdminLinks;

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="w-56 border-r border-border flex flex-col fixed h-full z-20" style={{ background: 'hsl(220 13% 6%)' }}>
        <div className="p-4 border-b border-border">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
              <Shield className="w-3.5 h-3.5 text-primary-foreground" />
            </div>
            <span className="font-bold text-sm tracking-tight">CivicAI</span>
          </Link>
        </div>

        {/* Role badge */}
        <div className="px-3 py-3 border-b border-border">
          <div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-secondary">
            {userRole === 'super_admin' 
              ? <Shield className="w-4 h-4 text-purple-400 shrink-0" />
              : <Building2 className="w-4 h-4 text-blue-400 shrink-0" />
            }
            <div className="min-w-0">
              <p className="text-xs font-semibold truncate">{profile?.full_name || 'Admin'}</p>
              <p className="text-xs text-muted-foreground truncate">
                {userRole === 'super_admin' ? 'Super Admin' : `${profile?.department || ''} Dept`}
              </p>
            </div>
          </div>
        </div>

        {/* Nav links */}
        <nav className="flex-1 p-3 space-y-1">
          {links.map(({ label, href, icon: Icon }) => (
            <Link
              key={href}
              to={href}
              className={`nav-link ${location.pathname === href ? 'active' : ''}`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="text-xs">{label}</span>
            </Link>
          ))}
        </nav>

        <div className="p-3 border-t border-border">
          <button onClick={handleSignOut} className="nav-link w-full text-left">
            <LogOut className="w-4 h-4" />
            <span className="text-xs">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 ml-56 min-h-screen">
        <div className="border-b border-border px-6 py-4 flex items-center justify-between sticky top-0 z-10" style={{ background: 'hsl(220 13% 5% / 0.9)', backdropFilter: 'blur(10px)' }}>
          <h1 className="text-base font-semibold">{title}</h1>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <div className="w-2 h-2 rounded-full bg-green-400" />
            System Online
          </div>
        </div>
        <div className="p-6 animate-fade-in">
          {children}
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
