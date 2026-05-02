import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { complaintsAPI, predictAPI } from '@/lib/api';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, LogOut, Plus, FileText, Clock, CheckCircle, AlertTriangle, Globe } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const DEPARTMENTS = ['Water', 'Sanitation', 'Road', 'Electrical', 'Parks', 'Health'];
const CATEGORIES: Record<string, string[]> = {
  'Water': ['Water Leakage', 'Irregular Water Supply', 'Water Quality', 'Pipe Burst'],
  'Sanitation': ['Garbage Collection', 'Drainage Blockage', 'Open Defecation', 'Waste Management'],
  'Road': ['Road Damage', 'Pothole', 'Road Widening', 'Traffic Signal'],
  'Electrical': ['Power Outage', 'Street Light Failure', 'Transformer Issue', 'Loose Wires'],
  'Parks': ['Park Maintenance', 'Broken Bench', 'Overgrown Grass', 'Missing Equipment'],
  'Health': ['Disease Outbreak', 'Mosquito Breeding', 'Unhygienic Market', 'Hospital Issue'],
};
const SOURCES = ['web', 'whatsapp', 'kiosk'];
const AREAS = ['Sector 12', 'Sector 14', 'Sector 21', 'Sector 45', 'Green Park', 'Civil Lines', 'Old Town', 'New Colony', 'Market Square', 'University Road'];

const CitizenDashboard = () => {
  const { profile, user, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [complaints, setComplaints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    text: '', dept: 'Water', category: '', source: 'web', area: '',
  });

  const fetchComplaints = async () => {
    if (!user) return;
    try {
      const data = await complaintsAPI.list();
      setComplaints(data || []);
    } catch (err) {
      console.error('Failed to fetch complaints:', err);
    }
    setLoading(false);
  };

  useEffect(() => { fetchComplaints(); }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !form.text || !form.category || !form.area) return;
    setSubmitting(true);

    try {
      const result = await complaintsAPI.create({
        original_text: form.text,
        department: form.dept,
        category: form.category,
        source: form.source,
        area: form.area,
      });

      toast({ title: 'Complaint submitted!', description: `Priority: ${result.priority} • Risk Score: ${result.risk_score}` });
      setForm({ text: '', dept: 'Water', category: '', source: 'web', area: '' });
      setShowForm(false);
      fetchComplaints();
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    }

    setSubmitting(false);
  };

  const getPriorityClass = (p: string) => {
    if (p === 'Critical') return 'badge-critical';
    if (p === 'High') return 'badge-high';
    if (p === 'Medium') return 'badge-medium';
    return 'badge-low';
  };

  const getStatusClass = (s: string) => {
    if (s === 'Resolved' || s === 'Closed') return 'badge-resolved';
    if (s === 'In Progress') return 'badge-inprogress';
    return 'badge-open';
  };

  const stats = {
    total: complaints.length,
    open: complaints.filter(c => c.status === 'Open').length,
    resolved: complaints.filter(c => c.status === 'Resolved' || c.status === 'Closed').length,
    high: complaints.filter(c => c.priority === 'High' || c.priority === 'Critical').length,
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border px-6 py-4 flex items-center justify-between sticky top-0 z-10" style={{ background: 'hsl(220 13% 5% / 0.9)', backdropFilter: 'blur(10px)' }}>
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
            <Shield className="w-3.5 h-3.5 text-primary-foreground" />
          </div>
          <span className="font-bold text-sm">CivicAI</span>
          <span className="text-xs text-muted-foreground">/ Citizen Portal</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground">{profile?.full_name}</span>
          <button onClick={async () => { await signOut(); navigate('/login'); }} className="p-2 rounded-lg hover:bg-secondary transition-colors">
            <LogOut className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Welcome */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold mb-1">Welcome, {profile?.full_name?.split(' ')[0]} 👋</h1>
          <p className="text-muted-foreground text-sm">Track your complaints and submit new ones below.</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Complaints', value: stats.total, icon: FileText, color: 'hsl(217 91% 60%)' },
            { label: 'Open', value: stats.open, icon: Clock, color: 'hsl(38 92% 50%)' },
            { label: 'Resolved', value: stats.resolved, icon: CheckCircle, color: 'hsl(142 71% 45%)' },
            { label: 'High Priority', value: stats.high, icon: AlertTriangle, color: 'hsl(0 72% 51%)' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="stat-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">{label}</p>
                  <p className="text-2xl font-bold">{value}</p>
                </div>
                <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: `${color}18`, border: `1px solid ${color}30` }}>
                  <Icon className="w-4 h-4" style={{ color }} />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Submit button */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-sm">Your Complaints</h2>
          <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors">
            <Plus className="w-4 h-4" />
            {showForm ? 'Cancel' : 'New Complaint'}
          </button>
        </div>

        {/* Complaint form */}
        {showForm && (
          <div className="glass-card p-6 mb-6 animate-fade-in">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Globe className="w-4 h-4 text-primary" />
              Submit a Complaint
              <span className="text-xs text-muted-foreground ml-1">AI will predict priority & department</span>
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1.5">Complaint (any language)</label>
                <textarea
                  value={form.text}
                  onChange={e => setForm({ ...form, text: e.target.value })}
                  placeholder="Describe your complaint in any language (Hindi, Tamil, English, etc.)"
                  rows={4}
                  required
                  className="w-full px-4 py-3 rounded-lg text-sm bg-secondary border border-border focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all resize-none"
                />
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1.5">Department</label>
                  <select value={form.dept} onChange={e => setForm({ ...form, dept: e.target.value, category: '' })}
                    className="w-full px-3 py-2 rounded-lg text-sm bg-secondary border border-border focus:outline-none focus:border-primary transition-all">
                    {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5">Category</label>
                  <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} required
                    className="w-full px-3 py-2 rounded-lg text-sm bg-secondary border border-border focus:outline-none focus:border-primary transition-all">
                    <option value="">Select...</option>
                    {(CATEGORIES[form.dept] || []).map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5">Area</label>
                  <select value={form.area} onChange={e => setForm({ ...form, area: e.target.value })} required
                    className="w-full px-3 py-2 rounded-lg text-sm bg-secondary border border-border focus:outline-none focus:border-primary transition-all">
                    <option value="">Select...</option>
                    {AREAS.map(a => <option key={a} value={a}>{a}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5">Source</label>
                  <select value={form.source} onChange={e => setForm({ ...form, source: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg text-sm bg-secondary border border-border focus:outline-none focus:border-primary transition-all">
                    {SOURCES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex gap-3">
                <button type="submit" disabled={submitting} className="bg-primary text-primary-foreground px-5 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-60">
                  {submitting ? 'Submitting...' : 'Submit Complaint'}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2 rounded-lg text-sm border border-border hover:bg-secondary transition-colors">Cancel</button>
              </div>
            </form>
          </div>
        )}

        {/* Complaints table */}
        <div className="glass-card overflow-hidden">
          {loading ? (
            <div className="p-8 text-center">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
            </div>
          ) : complaints.length === 0 ? (
            <div className="p-12 text-center">
              <FileText className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-40" />
              <p className="text-muted-foreground text-sm">No complaints yet. Submit your first one!</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Category</th><th>Department</th><th>Area</th><th>Priority</th><th>Status</th><th>Risk</th><th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {complaints.map(c => (
                    <tr key={c.id}>
                      <td className="text-sm font-medium">{c.category}</td>
                      <td className="text-xs text-muted-foreground">{c.department}</td>
                      <td className="text-xs text-muted-foreground">{c.area}</td>
                      <td><span className={getPriorityClass(c.priority)}>{c.priority}</span></td>
                      <td><span className={getStatusClass(c.status)}>{c.status}</span></td>
                      <td>
                        <span className={c.risk_score >= 70 ? 'risk-score-high' : c.risk_score >= 40 ? 'risk-score-medium' : 'risk-score-low'}>
                          {c.risk_score}
                        </span>
                      </td>
                      <td className="text-xs text-muted-foreground">{new Date(c.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CitizenDashboard;
