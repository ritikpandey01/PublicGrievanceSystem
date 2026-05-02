import React from 'react';
import AdminLayout from '@/components/AdminLayout';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, FileText, CheckSquare, Flag, Shield, Users, ArrowRight } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const SuperAdminDashboard = () => {
  const navigate = useNavigate();
  const { profile } = useAuth();

  const cards = [
    { title: 'Command Center', desc: 'Full analytics dashboard with insights', icon: LayoutDashboard, href: '/admin/command-center', color: 'hsl(217 91% 60%)' },
    { title: 'All Complaints', desc: 'View, validate, and manage all complaints', icon: FileText, href: '/admin/complaints', color: 'hsl(38 92% 50%)' },
    { title: 'Triage Success', desc: 'Track AI routing performance', icon: CheckSquare, href: '/admin/accuracy', color: 'hsl(142 71% 45%)' },
    { title: 'Flagged Users', desc: 'Manage flagged citizen accounts', icon: Flag, href: '/admin/flagged', color: 'hsl(0 72% 51%)' },
    { title: 'Verify Admins', desc: 'Approve department admin registrations', icon: Shield, href: '/admin/verify', color: 'hsl(280 100% 60%)' },
  ];

  return (
    <AdminLayout title="Super Admin Dashboard">
      <div className="space-y-6">
        <div className="glass-card p-5" style={{ background: 'linear-gradient(135deg, hsl(220 13% 9%), hsl(220 13% 7%))' }}>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl" style={{ background: 'hsl(280 100% 60% / 0.15)', border: '1px solid hsl(280 100% 60% / 0.3)' }}>
              <Shield className="w-5 h-5 m-3.5" style={{ color: 'hsl(280 100% 75%)' }} />
            </div>
            <div>
              <h2 className="font-bold">Welcome back, {profile?.full_name}</h2>
              <p className="text-xs text-muted-foreground">Super Administrator • Full Platform Access</p>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {cards.map(({ title, desc, icon: Icon, href, color }) => (
            <button key={title} onClick={() => navigate(href)} className="glass-card p-5 text-left hover:glow-border transition-all duration-300 group">
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: `${color}18`, border: `1px solid ${color}30` }}>
                  <Icon className="w-5 h-5" style={{ color }} />
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-1 transition-all" />
              </div>
              <h3 className="font-semibold mb-1 text-sm">{title}</h3>
              <p className="text-xs text-muted-foreground">{desc}</p>
            </button>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
};

export default SuperAdminDashboard;
