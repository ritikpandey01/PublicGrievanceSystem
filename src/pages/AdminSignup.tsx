import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Shield, Eye, EyeOff, AlertCircle, Building2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const DEPARTMENTS = ['Water', 'Sanitation', 'Road', 'Electrical', 'Parks', 'Health'];

const AdminSignup = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [department, setDepartment] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const { signUp } = useAuth();
  const { toast } = useToast();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!department) { setError('Please select a department.'); return; }
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    setLoading(true);
    const { error } = await signUp(email, password, fullName, 'dept_admin', department);
    setLoading(false);
    if (error) {
      setError(error.message || 'Signup failed. Please try again.');
    } else {
      setSuccess(true);
      toast({ title: 'Registration submitted!', description: 'Awaiting Super Admin approval.' });
    }
  };

  if (success) return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="glass-card p-8 max-w-md w-full text-center">
        <div className="w-16 h-16 rounded-full bg-warning/10 border border-warning/30 flex items-center justify-center mx-auto mb-4">
          <span className="text-3xl">⏳</span>
        </div>
        <h2 className="text-xl font-bold mb-2">Registration Submitted!</h2>
        <p className="text-muted-foreground text-sm mb-6">Your department admin account for <strong>{department}</strong> has been submitted for Super Admin approval. You'll be able to log in once verified.</p>
        <Link to="/login" className="block w-full bg-primary text-primary-foreground py-2.5 rounded-lg font-semibold text-sm text-center hover:bg-primary/90 transition-colors">
          Back to Login
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="fixed inset-0 pointer-events-none" style={{
        backgroundImage: `radial-gradient(hsl(217 91% 60% / 0.06) 1px, transparent 1px)`,
        backgroundSize: '32px 32px'
      }} />
      <div className="w-full max-w-md relative z-10">
        <Link to="/" className="flex items-center gap-2.5 justify-center mb-8">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
            <Shield className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-bold text-xl tracking-tight">CivicAI</span>
        </Link>
        <div className="glass-card p-8">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'hsl(217 91% 60% / 0.1)', border: '1px solid hsl(217 91% 60% / 0.3)' }}>
              <Building2 className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Department Admin Registration</h1>
              <p className="text-xs text-muted-foreground">Requires Super Admin approval</p>
            </div>
          </div>

          <div className="p-3 rounded-lg mb-5 text-xs" style={{ background: 'hsl(38 92% 50% / 0.08)', border: '1px solid hsl(38 92% 50% / 0.25)', color: 'hsl(38 92% 65%)' }}>
            ⚠️ After registration, your account will be pending until the Super Admin approves it.
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-lg mb-5 text-sm" style={{ background: 'hsl(0 72% 51% / 0.1)', border: '1px solid hsl(0 72% 51% / 0.3)', color: 'hsl(0 72% 65%)' }}>
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSignup} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Full Name</label>
              <input type="text" value={fullName} onChange={e => setFullName(e.target.value)}
                placeholder="Your full name" required
                className="w-full px-4 py-2.5 rounded-lg text-sm bg-secondary border border-border focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="admin@department.com" required
                className="w-full px-4 py-2.5 rounded-lg text-sm bg-secondary border border-border focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Department</label>
              <select value={department} onChange={e => setDepartment(e.target.value)} required
                className="w-full px-4 py-2.5 rounded-lg text-sm bg-secondary border border-border focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all">
                <option value="">Select department...</option>
                {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Password</label>
              <div className="relative">
                <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
                  placeholder="Min. 8 characters" required
                  className="w-full px-4 py-2.5 rounded-lg text-sm bg-secondary border border-border focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all pr-10" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-primary text-primary-foreground py-2.5 rounded-lg font-semibold text-sm hover:bg-primary/90 transition-colors disabled:opacity-60">
              {loading ? 'Submitting...' : 'Submit for Approval'}
            </button>
          </form>

          <p className="text-sm text-muted-foreground text-center mt-5">
            Already verified?{' '}
            <Link to="/login" className="text-primary hover:underline font-medium">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminSignup;
