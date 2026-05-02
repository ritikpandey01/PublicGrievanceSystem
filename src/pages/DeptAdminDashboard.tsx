import React from 'react';
import AdminLayout from '@/components/AdminLayout';
import { useNavigate } from 'react-router-dom';
import { FileText, CheckSquare, ArrowRight, Building2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const DeptAdminDashboard = () => {
  const navigate = useNavigate();
  const { profile } = useAuth();

  const cards = [
    { title: 'Department Complaints', desc: `View and manage ${profile?.department} department complaints`, icon: FileText, href: '/dept-admin/complaints', color: 'hsl(217 91% 60%)' },
    { title: 'Triage Success', desc: 'Track AI routing performance for your department', icon: CheckSquare, href: '/dept-admin/accuracy', color: 'hsl(142 71% 45%)' },
  ];

  return (
    <AdminLayout title="Department Dashboard">
      <div className="space-y-6">
        <div className="glass-card p-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl" style={{ background: 'hsl(217 91% 60% / 0.15)', border: '1px solid hsl(217 91% 60% / 0.3)' }}>
              <Building2 className="w-5 h-5 m-3.5 text-primary" />
            </div>
            <div>
              <h2 className="font-bold">{profile?.department} Department</h2>
              <p className="text-xs text-muted-foreground">Department Admin • {profile?.full_name}</p>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

export default DeptAdminDashboard;
