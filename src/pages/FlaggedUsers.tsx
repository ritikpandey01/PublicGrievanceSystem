import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { adminAPI } from '@/lib/api';
import { Flag, AlertTriangle, User, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const FlaggedUsers = () => {
  const [flaggedUsers, setFlaggedUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await adminAPI.flaggedUsers();
      setFlaggedUsers(data || []);
    } catch (err) {
      console.error('Failed to fetch flagged users:', err);
    }
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const unflag = async (id: string) => {
    try {
      await adminAPI.unflagUser(id);
      toast({ title: 'User unflagged' });
      fetchData();
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    }
  };

  return (
    <AdminLayout title="Flagged Users">
      <div className="space-y-6">
        <div className="grid grid-cols-3 gap-4">
          <div className="stat-card">
            <p className="text-xs text-muted-foreground mb-1">Total Flagged</p>
            <p className="text-3xl font-bold">{flaggedUsers.length}</p>
          </div>
          <div className="stat-card">
            <p className="text-xs text-muted-foreground mb-1">High Risk Users</p>
            <p className="text-3xl font-bold" style={{ color: 'hsl(0 72% 65%)' }}>
              {flaggedUsers.filter(f => f.reason === 'High-priority repeated complaints').length}
            </p>
          </div>
          <div className="stat-card">
            <p className="text-xs text-muted-foreground mb-1">Under Review</p>
            <p className="text-3xl font-bold" style={{ color: 'hsl(38 92% 65%)' }}>
              {flaggedUsers.length}
            </p>
          </div>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Flag className="w-4 h-4" style={{ color: 'hsl(0 72% 65%)' }} />
            <h2 className="font-semibold text-sm">Flagged Citizens</h2>
          </div>
          {loading ? (
            <div className="space-y-2">{[1,2,3].map(i => <div key={i} className="skeleton h-14 rounded-lg" />)}</div>
          ) : flaggedUsers.length === 0 ? (
            <div className="py-12 text-center">
              <Flag className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-40" />
              <p className="text-muted-foreground text-sm">No flagged users</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Citizen</th><th>Reason</th><th>Notes</th><th>Flagged On</th><th>Action</th>
                </tr>
              </thead>
              <tbody>
                {flaggedUsers.map(flag => (
                  <tr key={flag.id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: 'hsl(0 72% 51% / 0.15)', color: 'hsl(0 72% 65%)' }}>
                          {flag.citizen_name?.[0] || '?'}
                        </div>
                        <div>
                          <p className="text-sm font-medium">{flag.citizen_name || 'Unknown'}</p>
                          <p className="text-xs text-muted-foreground">{flag.citizen_email || flag.citizen_id.slice(0,8)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="text-xs text-muted-foreground">{flag.reason || '—'}</td>
                    <td className="text-xs text-muted-foreground max-w-[200px] truncate">{flag.notes || '—'}</td>
                    <td className="text-xs text-muted-foreground">{new Date(flag.created_at).toLocaleDateString()}</td>
                    <td>
                      <button onClick={() => unflag(flag.id)} className="text-xs px-2 py-1 rounded flex items-center gap-1" style={{ background: 'hsl(0 72% 51% / 0.1)', color: 'hsl(0 72% 65%)' }}>
                        <Trash2 className="w-3 h-3" /> Unflag
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default FlaggedUsers;
