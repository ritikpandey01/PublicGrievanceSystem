import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { adminAPI } from '@/lib/api';
import { CheckCircle, XCircle, Clock, Shield, Users, Building2, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

const AdminVerification = () => {
  const [pendingAdmins, setPendingAdmins] = useState<any[]>([]);
  const [verifiedAdmins, setVerifiedAdmins] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const { user } = useAuth();

  const fetchAdmins = async () => {
    setLoading(true);
    try {
      const data = await adminAPI.pendingAdmins();
      setPendingAdmins(data.pending || []);
      setVerifiedAdmins(data.verified || []);
    } catch (err) {
      console.error('Failed to fetch admins:', err);
    }
    setLoading(false);
  };

  useEffect(() => { fetchAdmins(); }, []);

  const verify = async (profileId: string) => {
    try {
      await adminAPI.verifyAdmin(profileId, 'verify');
      toast({ title: 'Admin verified!', description: 'Department admin can now log in.' });
      fetchAdmins();
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    }
  };

  const reject = async (profileId: string) => {
    try {
      await adminAPI.verifyAdmin(profileId, 'reject');
      toast({ title: 'Admin rejected', description: 'Registration has been removed.' });
      fetchAdmins();
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    }
  };

  return (
    <AdminLayout title="Admin Verification Panel">
      <div className="space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Pending Approval', value: pendingAdmins.length, icon: Clock, color: 'hsl(38 92% 50%)' },
            { label: 'Verified Admins', value: verifiedAdmins.length, icon: CheckCircle, color: 'hsl(142 71% 45%)' },
            { label: 'Total Dept Admins', value: pendingAdmins.length + verifiedAdmins.length, icon: Building2, color: 'hsl(217 91% 60%)' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="stat-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">{label}</p>
                  <p className="text-3xl font-bold">{value}</p>
                </div>
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: `${color}18`, border: `1px solid ${color}30` }}>
                  <Icon className="w-5 h-5" style={{ color }} />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pending */}
        <div className="glass-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-4 h-4 text-warning" style={{ color: 'hsl(38 92% 65%)' }} />
            <h2 className="font-semibold text-sm">Pending Approvals</h2>
            {pendingAdmins.length > 0 && (
              <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'hsl(38 92% 50% / 0.15)', color: 'hsl(38 92% 65%)' }}>
                {pendingAdmins.length} waiting
              </span>
            )}
          </div>
          {loading ? (
            <div className="space-y-2">{[1,2].map(i => <div key={i} className="skeleton h-12 rounded-lg" />)}</div>
          ) : pendingAdmins.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">No pending approvals</p>
          ) : (
            <div className="space-y-2">
              {pendingAdmins.map((admin) => (
                <div key={admin.id} className="flex items-center justify-between p-3 rounded-lg" style={{ background: 'hsl(220 13% 10%)' }}>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                      {admin.full_name[0]}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{admin.full_name}</p>
                      <p className="text-xs text-muted-foreground">{admin.email} • {admin.department}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => verify(admin.id)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors" style={{ background: 'hsl(142 71% 45% / 0.15)', color: 'hsl(142 71% 55%)', border: '1px solid hsl(142 71% 45% / 0.3)' }}>
                      <CheckCircle className="w-3.5 h-3.5" /> Verify
                    </button>
                    <button onClick={() => reject(admin.id)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors" style={{ background: 'hsl(0 72% 51% / 0.1)', color: 'hsl(0 72% 65%)', border: '1px solid hsl(0 72% 51% / 0.25)' }}>
                      <XCircle className="w-3.5 h-3.5" /> Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Verified admins */}
        <div className="glass-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle className="w-4 h-4" style={{ color: 'hsl(142 71% 55%)' }} />
            <h2 className="font-semibold text-sm">Verified Department Admins</h2>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th><th>Email</th><th>Department</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {verifiedAdmins.map(admin => (
                <tr key={admin.id}>
                  <td className="font-medium text-sm">{admin.full_name}</td>
                  <td className="text-muted-foreground text-xs">{admin.email}</td>
                  <td><span className="badge-open">{admin.department}</span></td>
                  <td><span className="badge-resolved">✓ Verified</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminVerification;
