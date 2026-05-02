import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { adminAPI } from '@/lib/api';
import { BarChart3, Users, FileText, CheckCircle, TrendingUp, AlertTriangle, Lightbulb, MapPin, Clock } from 'lucide-react';

const CommandCenter = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await adminAPI.commandCenter();
        setData(result);
      } catch (err) {
        console.error('Failed to fetch command center data:', err);
      }
      setLoading(false);
    };

    fetchData();
  }, []);

  if (loading) return (
    <AdminLayout title="Smart City Command Center">
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    </AdminLayout>
  );

  if (!data) return (
    <AdminLayout title="Smart City Command Center">
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Failed to load data. Make sure the backend is running.</p>
      </div>
    </AdminLayout>
  );

  return (
    <AdminLayout title="Smart City Command Center">
      <div className="space-y-6">
        {/* Overall metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Complaints', value: data.total, icon: FileText, color: 'hsl(217 91% 60%)' },
            { label: 'Total Citizens', value: data.citizens, icon: Users, color: 'hsl(142 71% 45%)' },
            { label: 'Resolved', value: `${data.resolved_pct}%`, icon: CheckCircle, color: 'hsl(142 71% 45%)' },
            { label: 'Avg per Citizen', value: data.avg_per_user, icon: TrendingUp, color: 'hsl(38 92% 50%)' },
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Priority analysis */}
          <div className="glass-card p-5">
            <h2 className="font-semibold text-sm mb-4 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-warning" style={{ color: 'hsl(38 92% 65%)' }} />
              Priority Distribution
            </h2>
            <div className="space-y-3">
              {data.by_priority.map(({ priority, count, pct }: any) => {
                const colors: Record<string, string> = { Low: 'hsl(142 71% 45%)', Medium: 'hsl(38 92% 50%)', High: 'hsl(0 72% 51%)', Critical: 'hsl(280 100% 60%)' };
                const color = colors[priority];
                return (
                  <div key={priority}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-medium" style={{ color }}>{priority}</span>
                      <span className="text-xs text-muted-foreground">{count} ({pct}%)</span>
                    </div>
                    <div className="h-2 bg-secondary rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color, opacity: 0.8 }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Department load */}
          <div className="glass-card p-5">
            <h2 className="font-semibold text-sm mb-4 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-primary" />
              Department Load
            </h2>
            <div className="space-y-3">
              {data.by_dept.map(({ dept, count, pct }: any, i: number) => (
                <div key={dept}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-medium">{dept}</span>
                    <div className="flex items-center gap-2">
                      {i === 0 && <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: 'hsl(0 72% 51% / 0.15)', color: 'hsl(0 72% 65%)' }}>Overloaded</span>}
                      <span className="text-xs text-muted-foreground">{count} ({pct}%)</span>
                    </div>
                  </div>
                  <div className="h-2 bg-secondary rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, background: i === 0 ? 'hsl(0 72% 51%)' : 'hsl(217 91% 60%)', opacity: 0.7 }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Category analysis */}
          <div className="glass-card p-5">
            <h2 className="font-semibold text-sm mb-4">Category Analysis</h2>
            <div className="space-y-2">
              {data.by_category.map(({ cat, count }: any, i: number) => (
                <div key={cat} className="flex items-center justify-between p-2 rounded-lg" style={{ background: i === 0 ? 'hsl(217 91% 60% / 0.08)' : 'transparent' }}>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-muted-foreground w-5">#{i + 1}</span>
                    <span className="text-sm">{cat}</span>
                    {i === 0 && <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: 'hsl(217 91% 60% / 0.15)', color: 'hsl(217 91% 70%)' }}>Most Frequent</span>}
                  </div>
                  <span className="text-sm font-bold">{count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Urban hotspots */}
          <div className="glass-card p-5">
            <h2 className="font-semibold text-sm mb-4 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary" />
              Urban Hotspots
            </h2>
            <div className="space-y-2">
              {data.hotspots.map(({ area, count }: any, i: number) => (
                <div key={area} className="flex items-center justify-between p-2 rounded-lg hover:bg-secondary transition-colors">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold" style={{
                      background: i === 0 ? 'hsl(0 72% 51% / 0.2)' : i < 3 ? 'hsl(38 92% 50% / 0.15)' : 'hsl(217 91% 60% / 0.1)',
                      color: i === 0 ? 'hsl(0 72% 65%)' : i < 3 ? 'hsl(38 92% 65%)' : 'hsl(217 91% 70%)'
                    }}>
                      {i + 1}
                    </div>
                    <span className="text-sm">{area}</span>
                  </div>
                  <span className="text-sm font-bold">{count} complaints</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top users */}
          <div className="glass-card p-5">
            <h2 className="font-semibold text-sm mb-4 flex items-center gap-2">
              <Users className="w-4 h-4" />
              Most Active Citizens
            </h2>
            <table className="data-table">
              <thead><tr><th>Citizen</th><th>Complaints</th></tr></thead>
              <tbody>
                {data.top_users.map((u: any) => (
                  <tr key={u.email}>
                    <td>
                      <div>
                        <p className="text-sm font-medium">{u.name}</p>
                        <p className="text-xs text-muted-foreground">{u.email}</p>
                      </div>
                    </td>
                    <td><span className="text-sm font-bold text-primary">{u.count}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* High risk */}
          <div className="glass-card p-5">
            <h2 className="font-semibold text-sm mb-4 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" style={{ color: 'hsl(0 72% 65%)' }} />
              High Risk Complaints
            </h2>
            <div className="space-y-2">
              {data.high_risk.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">No high-risk complaints</p>
              ) : data.high_risk.map((c: any) => (
                <div key={c.id} className="flex items-center justify-between p-2.5 rounded-lg" style={{ background: 'hsl(0 72% 51% / 0.06)', border: '1px solid hsl(0 72% 51% / 0.15)' }}>
                  <div>
                    <p className="text-xs font-medium">{c.category}</p>
                    <p className="text-xs text-muted-foreground">{c.department} • {c.area}</p>
                  </div>
                  <span className="risk-score-high text-sm">{c.risk_score}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Auto Insights */}
        <div className="glass-card p-5">
          <h2 className="font-semibold text-sm mb-4 flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-primary" />
            Auto-Generated Insights
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {data.insights.map((insight: string, i: number) => (
              <div key={i} className="insight-card">
                <div className="w-6 h-6 rounded-full bg-primary/15 flex items-center justify-center shrink-0 text-xs font-bold text-primary">{i + 1}</div>
                <p className="text-sm leading-relaxed">{insight}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default CommandCenter;
