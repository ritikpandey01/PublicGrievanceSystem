import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { adminAPI } from '@/lib/api';
import { CheckCircle, XCircle, TrendingUp, Target, Clock, AlertTriangle } from 'lucide-react';

const ModelAccuracy = () => {
  const [stats, setStats] = useState<any>(null);
  const [corrections, setCorrections] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await adminAPI.modelAccuracy();
        setStats(data);
        setCorrections(data.recent_corrections || []);
      } catch (err) {
        console.error('Failed to fetch model accuracy:', err);
      }
      setLoading(false);
    };

    fetchData();
  }, []);

  if (loading) return (
    <AdminLayout title="Triage Success Rate">
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    </AdminLayout>
  );

  if (!stats) return (
    <AdminLayout title="Triage Success Rate">
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Failed to load data. Make sure the backend is running.</p>
      </div>
    </AdminLayout>
  );

  return (
    <AdminLayout title="Triage Success Rate">
      <div className="space-y-6">
        {/* Key metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Routing Success', value: `${stats.accuracy}%`, icon: Target, color: 'hsl(142 71% 45%)' },
            { label: 'Evaluated Complaints', value: stats.total, icon: CheckCircle, color: 'hsl(217 91% 60%)' },
            { label: 'Correct Predictions', value: stats.correct, icon: TrendingUp, color: 'hsl(142 71% 45%)' },
            { label: 'Admin Corrections', value: stats.corrections, icon: AlertTriangle, color: 'hsl(38 92% 50%)' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="stat-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">{label}</p>
                  <p className="text-3xl font-bold" style={label === 'Routing Success' ? { color } : {}}>{value}</p>
                </div>
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: `${color}18`, border: `1px solid ${color}30` }}>
                  <Icon className="w-5 h-5" style={{ color }} />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Big accuracy display */}
        <div className="glass-card p-6" style={{ background: 'linear-gradient(135deg, hsl(220 13% 8%), hsl(220 13% 6%))' }}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Current Routing Success Rate</p>
              <div className="flex items-end gap-3">
                <span className="text-6xl font-extrabold" style={{ color: 'hsl(142 71% 55%)', fontVariantNumeric: 'tabular-nums' }}>{stats.accuracy}%</span>
                <div className="pb-2">
                  <div className="flex items-center gap-1 text-xs" style={{ color: 'hsl(142 71% 55%)' }}>
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>Based on recent validations</span>
                  </div>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                Routing improved using <span className="text-primary font-medium">{stats.corrections} admin corrections</span>. 
                Target: 95% success rate.
              </p>
            </div>
            <div className="hidden md:flex items-center gap-1">
              {stats.trend.map((t: any, i: number) => (
                <div key={i} className="flex flex-col items-center gap-1">
                  <div className="w-8 rounded-t" style={{ 
                    height: `${(t.accuracy - 85) * 8}px`,
                    background: `hsl(142 71% ${45 + (t.accuracy - 88)}%)`
                  }} />
                  <p className="text-xs text-muted-foreground">{t.day}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-4 h-2 bg-secondary rounded-full overflow-hidden">
            <div className="h-full rounded-full" style={{ width: `${stats.accuracy}%`, background: 'linear-gradient(90deg, hsl(142 71% 45%), hsl(199 89% 48%))' }} />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Category accuracy */}
          <div className="glass-card p-5">
            <h2 className="font-semibold text-sm mb-4 flex items-center gap-2">
              <Target className="w-4 h-4 text-primary" />
              Category-wise Success Rate
            </h2>
            <div className="space-y-3">
              {stats.category_accuracy.map(({ category, correct, total, pct }: any) => (
                <div key={category}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-medium">{category}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">{correct}/{total}</span>
                      <span className="text-xs font-bold" style={{ color: pct >= 90 ? 'hsl(142 71% 55%)' : pct >= 85 ? 'hsl(38 92% 65%)' : 'hsl(0 72% 65%)' }}>{pct}%</span>
                    </div>
                  </div>
                  <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, background: pct >= 90 ? 'hsl(142 71% 45%)' : pct >= 85 ? 'hsl(38 92% 50%)' : 'hsl(0 72% 51%)' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent corrections */}
          <div className="glass-card p-5">
            <h2 className="font-semibold text-sm mb-4 flex items-center gap-2">
              <Clock className="w-4 h-4 text-muted-foreground" />
              Recent Corrections
            </h2>
            {corrections.length === 0 ? (
              <div className="py-8 text-center">
                <CheckCircle className="w-8 h-8 text-muted-foreground mx-auto mb-2 opacity-40" />
                <p className="text-sm text-muted-foreground">No corrections yet</p>
                <p className="text-xs text-muted-foreground mt-1">Validate complaints from the All Complaints page</p>
              </div>
            ) : (
              <div className="space-y-2">
                {corrections.map((c) => (
                  <div key={c.id} className="p-3 rounded-lg" style={{ background: 'hsl(220 13% 10%)' }}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs text-muted-foreground">{new Date(c.created_at).toLocaleDateString()}</span>
                      <XCircle className="w-3.5 h-3.5" style={{ color: 'hsl(0 72% 65%)' }} />
                    </div>
                    {c.original_priority !== c.corrected_priority && (
                      <div className="text-xs flex items-center gap-1.5">
                        <span className="text-muted-foreground">Priority:</span>
                        <span style={{ color: 'hsl(0 72% 65%)' }}>{c.original_priority}</span>
                        <span className="text-muted-foreground">→</span>
                        <span style={{ color: 'hsl(142 71% 55%)' }}>{c.corrected_priority}</span>
                      </div>
                    )}
                    {c.original_department !== c.corrected_department && (
                      <div className="text-xs flex items-center gap-1.5">
                        <span className="text-muted-foreground">Dept:</span>
                        <span style={{ color: 'hsl(0 72% 65%)' }}>{c.original_department}</span>
                        <span className="text-muted-foreground">→</span>
                        <span style={{ color: 'hsl(142 71% 55%)' }}>{c.corrected_department}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default ModelAccuracy;
