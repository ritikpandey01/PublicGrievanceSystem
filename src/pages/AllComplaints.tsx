import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { complaintsAPI, adminAPI } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { CheckCircle, XCircle, Edit2, Flag, AlertTriangle, Filter, Search, ChevronDown, ChevronUp, X, Save } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
const DEPARTMENTS = ['Water', 'Sanitation', 'Road', 'Electrical', 'Parks', 'Health'];
const STATUSES = ['Open', 'In Progress', 'Resolved', 'Closed', 'Escalated'];
const CATEGORIES = ['Water Leakage', 'Irregular Water Supply', 'Garbage Collection', 'Drainage Blockage', 'Road Damage', 'Pothole', 'Power Outage', 'Street Light Failure', 'Park Maintenance', 'Disease Outbreak'];

const AllComplaints = () => {
  const [complaints, setComplaints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [sortBy, setSortBy] = useState<string>('created_at');
  const [sortAsc, setSortAsc] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState<any>(null);
  const [editMode, setEditMode] = useState(false);
  const [editData, setEditData] = useState<any>({});
  const { toast } = useToast();
  const { user, userRole, profile } = useAuth();

  const fetchData = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (filterPriority) params.priority = filterPriority;
      if (filterStatus) params.status = filterStatus;
      if (filterDept && userRole !== 'dept_admin') params.department = filterDept;
      const data = await complaintsAPI.list(Object.keys(params).length > 0 ? params : undefined);
      setComplaints(data || []);
    } catch (err) {
      console.error('Failed to fetch complaints:', err);
    }
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const validatePrediction = async (complaintId: string, isCorrect: boolean) => {
    try {
      await complaintsAPI.validate(complaintId, isCorrect);
      toast({ title: isCorrect ? '✓ Marked as correct' : '✗ Marked as incorrect' });
      fetchData();
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    }
  };

  const updateStatus = async (complaintId: string, status: string) => {
    try {
      await complaintsAPI.updateStatus(complaintId, status);
      toast({ title: `Status updated to ${status}` });
      fetchData();
      if (selectedComplaint?.id === complaintId) setSelectedComplaint((p: any) => ({ ...p, status }));
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    }
  };

  const flagUser = async (complaintId: string) => {
    try {
      await complaintsAPI.flag(complaintId);
      toast({ title: '🚩 User flagged' });
      fetchData();
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    }
  };

  const saveEdit = async () => {
    if (!selectedComplaint) return;
    try {
      await complaintsAPI.correct(selectedComplaint.id, {
        priority: editData.priority,
        department: editData.department,
        category: editData.category,
        status: editData.status,
      });
      toast({ title: 'Complaint updated!' });
      setEditMode(false);
      setSelectedComplaint(null);
      fetchData();
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    }
  };

  const filtered = complaints.filter(c => {
    const searchMatch = !search || (c.translated_text || '').toLowerCase().includes(search.toLowerCase()) || (c.category || '').toLowerCase().includes(search.toLowerCase()) || (c.citizen_name || '').toLowerCase().includes(search.toLowerCase());
    const priMatch = !filterPriority || c.priority === filterPriority;
    const statMatch = !filterStatus || c.status === filterStatus;
    const deptMatch = !filterDept || c.department === filterDept;
    return searchMatch && priMatch && statMatch && deptMatch;
  }).sort((a, b) => {
    let av = a[sortBy], bv = b[sortBy];
    if (typeof av === 'string') av = av.toLowerCase();
    if (typeof bv === 'string') bv = bv.toLowerCase();
    return sortAsc ? (av > bv ? 1 : -1) : (av < bv ? 1 : -1);
  });

  const toggleSort = (col: string) => {
    if (sortBy === col) setSortAsc(!sortAsc);
    else { setSortBy(col); setSortAsc(false); }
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

  const SortIcon = ({ col }: { col: string }) => (
    sortBy === col ? (sortAsc ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />) : null
  );

  return (
    <AdminLayout title="All Complaints">
      <div className="space-y-4">
        {/* Filters */}
        <div className="glass-card p-4">
          <div className="flex flex-wrap gap-3 items-center">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search complaints, citizens..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-secondary border border-border rounded-lg focus:outline-none focus:border-primary transition-all" />
            </div>
            {[
              { val: filterPriority, set: setFilterPriority, opts: PRIORITIES, label: 'Priority' },
              { val: filterStatus, set: setFilterStatus, opts: STATUSES, label: 'Status' },
              { val: filterDept, set: setFilterDept, opts: DEPARTMENTS, label: 'Department' },
            ].map(({ val, set, opts, label }) => (
              <select key={label} value={val} onChange={e => set(e.target.value)}
                className="px-3 py-2 text-sm bg-secondary border border-border rounded-lg focus:outline-none focus:border-primary transition-all">
                <option value="">All {label}</option>
                {opts.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            ))}
            {(search || filterPriority || filterStatus || filterDept) && (
              <button onClick={() => { setSearch(''); setFilterPriority(''); setFilterStatus(''); setFilterDept(''); }} className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
                <X className="w-3 h-3" /> Clear
              </button>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-2">{filtered.length} complaints shown</p>
        </div>

        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto scrollbar-thin">
            <table className="data-table">
              <thead>
                <tr>
                  <th onClick={() => toggleSort('created_at')} className="cursor-pointer hover:text-foreground">
                    <span className="flex items-center gap-1">Date <SortIcon col="created_at" /></span>
                  </th>
                  <th>Citizen</th>
                  <th onClick={() => toggleSort('category')} className="cursor-pointer hover:text-foreground">
                    <span className="flex items-center gap-1">Category <SortIcon col="category" /></span>
                  </th>
                  <th>Dept</th>
                  <th onClick={() => toggleSort('priority')} className="cursor-pointer hover:text-foreground">
                    <span className="flex items-center gap-1">Priority <SortIcon col="priority" /></span>
                  </th>
                  <th onClick={() => toggleSort('risk_score')} className="cursor-pointer hover:text-foreground">
                    <span className="flex items-center gap-1">Risk <SortIcon col="risk_score" /></span>
                  </th>
                  <th onClick={() => toggleSort('status')} className="cursor-pointer hover:text-foreground">
                    <span className="flex items-center gap-1">Status <SortIcon col="status" /></span>
                  </th>
                  <th>Predict</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  [1,2,3,4,5].map(i => (
                    <tr key={i}><td colSpan={9}><div className="skeleton h-8 rounded" /></td></tr>
                  ))
                ) : filtered.map(c => {
                  const slaBreaching = c.sla_deadline && new Date(c.sla_deadline) < new Date(Date.now() + 24*3600*1000) && c.status !== 'Resolved';
                  return (
                    <tr key={c.id} className="cursor-pointer" onClick={() => { setSelectedComplaint(c); setEditMode(false); setEditData({ priority: c.priority, department: c.department, category: c.actual_category || c.category, status: c.status }); }}>
                      <td className="text-xs text-muted-foreground">{new Date(c.created_at).toLocaleDateString()}</td>
                      <td>
                        <div className="flex items-center gap-2">
                          <span className="text-sm">{c.citizen_name || 'Unknown'}</span>
                          {c.is_user_flagged && <Flag className="w-3 h-3" style={{ color: 'hsl(0 72% 65%)' }} />}
                        </div>
                        <p className="text-xs text-muted-foreground">{c.detected_language !== 'en' ? `🌐 ${c.detected_language?.toUpperCase()}` : '🇬🇧 EN'}</p>
                      </td>
                      <td className="text-sm">{c.category}</td>
                      <td className="text-xs text-muted-foreground">{c.department}</td>
                      <td><span className={getPriorityClass(c.priority)}>{c.priority}</span></td>
                      <td>
                        <span className={c.risk_score >= 70 ? 'risk-score-high' : c.risk_score >= 40 ? 'risk-score-medium' : 'risk-score-low'}>
                          {c.risk_score}
                          {slaBreaching && <span title="SLA breach risk"> ⚠️</span>}
                        </span>
                      </td>
                      <td><span className={getStatusClass(c.status)}>{c.status}</span></td>
                      <td onClick={e => e.stopPropagation()}>
                        {c.prediction_validated ? (
                          <span className="text-xs">{c.prediction_correct ? '✅' : '❌'}</span>
                        ) : (
                          <div className="flex gap-1">
                            <button onClick={() => validatePrediction(c.id, true)} className="w-6 h-6 rounded flex items-center justify-center hover:bg-secondary" title="Mark correct">
                              <CheckCircle className="w-3.5 h-3.5" style={{ color: 'hsl(142 71% 55%)' }} />
                            </button>
                            <button onClick={() => validatePrediction(c.id, false)} className="w-6 h-6 rounded flex items-center justify-center hover:bg-secondary" title="Mark incorrect">
                              <XCircle className="w-3.5 h-3.5" style={{ color: 'hsl(0 72% 65%)' }} />
                            </button>
                          </div>
                        )}
                      </td>
                      <td onClick={e => e.stopPropagation()}>
                        <div className="flex gap-1">
                          <button onClick={() => { setSelectedComplaint(c); setEditMode(true); setEditData({ priority: c.priority, department: c.department, category: c.actual_category || c.category, status: c.status }); }} className="w-6 h-6 rounded flex items-center justify-center hover:bg-secondary" title="Edit">
                            <Edit2 className="w-3 h-3 text-muted-foreground" />
                          </button>
                          {!c.is_user_flagged && (
                            <button onClick={() => flagUser(c.id)} className="w-6 h-6 rounded flex items-center justify-center hover:bg-secondary" title="Flag user">
                              <Flag className="w-3 h-3 text-muted-foreground" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Detail panel */}
        {selectedComplaint && (
          <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-end" onClick={() => setSelectedComplaint(null)}>
            <div className="w-full max-w-lg bg-card border-l border-border h-full overflow-y-auto scrollbar-thin" onClick={e => e.stopPropagation()}>
              <div className="sticky top-0 border-b border-border px-5 py-4 flex items-center justify-between" style={{ background: 'hsl(220 13% 8%)' }}>
                <h2 className="font-semibold text-sm">Complaint Details</h2>
                <div className="flex items-center gap-2">
                  {!editMode && (
                    <button onClick={() => setEditMode(true)} className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs" style={{ background: 'hsl(217 91% 60% / 0.1)', color: 'hsl(217 91% 70%)' }}>
                      <Edit2 className="w-3 h-3" /> Edit
                    </button>
                  )}
                  <button onClick={() => setSelectedComplaint(null)} className="p-1.5 hover:bg-secondary rounded"><X className="w-4 h-4" /></button>
                </div>
              </div>

              <div className="p-5 space-y-5">
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-2">Original Text ({selectedComplaint.detected_language?.toUpperCase() || 'EN'})</p>
                  <p className="text-sm p-3 rounded-lg" style={{ background: 'hsl(220 13% 10%)' }}>{selectedComplaint.original_text}</p>
                </div>
                {selectedComplaint.translated_text && selectedComplaint.translated_text !== selectedComplaint.original_text && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2">Translated (English)</p>
                    <p className="text-sm p-3 rounded-lg" style={{ background: 'hsl(217 91% 60% / 0.06)', border: '1px solid hsl(217 91% 60% / 0.15)' }}>{selectedComplaint.translated_text}</p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Predicted Category</p>
                    <p className="text-sm font-medium">{selectedComplaint.predicted_category || selectedComplaint.category}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Predicted Priority</p>
                    <span className={getPriorityClass(selectedComplaint.predicted_priority || selectedComplaint.priority)}>{selectedComplaint.predicted_priority || selectedComplaint.priority}</span>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Predicted Department</p>
                    <p className="text-sm">{selectedComplaint.predicted_department || selectedComplaint.department}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Risk Score</p>
                    <span className={`font-bold text-lg ${selectedComplaint.risk_score >= 70 ? 'risk-score-high' : selectedComplaint.risk_score >= 40 ? 'risk-score-medium' : 'risk-score-low'}`}>{selectedComplaint.risk_score}</span>
                  </div>
                </div>

                {selectedComplaint.ai_suggested_action && (
                  <div className="insight-card">
                    <span className="text-base">🤖</span>
                    <div>
                      <p className="text-xs font-medium text-primary mb-1">AI Suggested Action</p>
                      <p className="text-sm">{selectedComplaint.ai_suggested_action}</p>
                    </div>
                  </div>
                )}

                {selectedComplaint.sla_deadline && (
                  <div className="p-3 rounded-lg" style={{ background: new Date(selectedComplaint.sla_deadline) < new Date() ? 'hsl(0 72% 51% / 0.1)' : 'hsl(38 92% 50% / 0.08)', border: `1px solid ${new Date(selectedComplaint.sla_deadline) < new Date() ? 'hsl(0 72% 51% / 0.3)' : 'hsl(38 92% 50% / 0.25)'}` }}>
                    <p className="text-xs font-medium mb-1">{new Date(selectedComplaint.sla_deadline) < new Date() ? '🔴 SLA Breached' : '⚠️ SLA Deadline'}</p>
                    <p className="text-sm">{new Date(selectedComplaint.sla_deadline).toLocaleString()}</p>
                  </div>
                )}

                {editMode ? (
                  <div className="space-y-3 p-4 rounded-lg" style={{ background: 'hsl(220 13% 10%)' }}>
                    <p className="text-xs font-semibold text-primary">Edit Prediction</p>
                    {[
                      { label: 'Priority', key: 'priority', opts: PRIORITIES },
                      { label: 'Department', key: 'department', opts: DEPARTMENTS },
                      { label: 'Status', key: 'status', opts: STATUSES },
                    ].map(({ label, key, opts }) => (
                      <div key={key}>
                        <label className="block text-xs font-medium mb-1">{label}</label>
                        <select value={editData[key]} onChange={e => setEditData({ ...editData, [key]: e.target.value })}
                          className="w-full px-3 py-2 rounded text-sm bg-secondary border border-border focus:outline-none focus:border-primary">
                          {opts.map(o => <option key={o} value={o}>{o}</option>)}
                        </select>
                      </div>
                    ))}
                    <div>
                      <label className="block text-xs font-medium mb-1">Category</label>
                      <select value={editData.category} onChange={e => setEditData({ ...editData, category: e.target.value })}
                        className="w-full px-3 py-2 rounded text-sm bg-secondary border border-border focus:outline-none focus:border-primary">
                        {CATEGORIES.map(o => <option key={o} value={o}>{o}</option>)}
                      </select>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={saveEdit} className="flex items-center gap-1.5 px-4 py-2 rounded text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90">
                        <Save className="w-3.5 h-3.5" /> Save Changes
                      </button>
                      <button onClick={() => setEditMode(false)} className="px-4 py-2 rounded text-sm border border-border hover:bg-secondary">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2">Update Status</p>
                    <div className="flex flex-wrap gap-2">
                      {STATUSES.map(s => (
                        <button key={s} onClick={() => updateStatus(selectedComplaint.id, s)}
                          className="px-3 py-1 rounded text-xs font-medium transition-colors"
                          style={{ background: selectedComplaint.status === s ? 'hsl(217 91% 60% / 0.2)' : 'hsl(220 13% 12%)', color: selectedComplaint.status === s ? 'hsl(217 91% 70%)' : 'hsl(215 20% 55%)', border: `1px solid ${selectedComplaint.status === s ? 'hsl(217 91% 60% / 0.3)' : 'hsl(220 13% 18%)'}` }}>
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AllComplaints;
