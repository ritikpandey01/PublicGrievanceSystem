import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Shield, Eye, EyeOff, AlertCircle, Building2, Users, ChevronRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const { error } = await signIn(email, password);
    setLoading(false);
    if (error) {
      setError(error.message || 'Invalid email or password. Please try again.');
    } else {
      toast({ title: 'Welcome back!', description: 'Successfully logged in.' });
    }
  };

  const quickLogin = (e: string, p: string) => {
    setEmail(e);
    setPassword(p);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="fixed inset-0 pointer-events-none" style={{
        backgroundImage: `radial-gradient(hsl(217 91% 60% / 0.06) 1px, transparent 1px)`,
        backgroundSize: '32px 32px'
      }} />
      
      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 justify-center mb-8">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
            <Shield className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-bold text-xl tracking-tight">CivicAI</span>
        </Link>

        <div className="glass-card p-8">
          <h1 className="text-2xl font-bold mb-1">Sign in</h1>
          <p className="text-muted-foreground text-sm mb-6">Access your governance dashboard</p>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-lg mb-5 text-sm" style={{ background: 'hsl(0 72% 51% / 0.1)', border: '1px solid hsl(0 72% 51% / 0.3)', color: 'hsl(0 72% 65%)' }}>
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full px-4 py-2.5 rounded-lg text-sm bg-secondary border border-border focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-4 py-2.5 rounded-lg text-sm bg-secondary border border-border focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all pr-10"
                  required
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-primary-foreground py-2.5 rounded-lg font-semibold text-sm hover:bg-primary/90 transition-colors disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6">
            <p className="text-xs text-muted-foreground mb-3 text-center">— Quick Login —</p>
            <div className="space-y-2">
              <button onClick={() => quickLogin('ritik@gmail.com', 'Ritik@32740')} className="w-full flex items-center justify-between p-2.5 rounded-lg border border-border hover:bg-secondary transition-colors text-xs">
                <div className="flex items-center gap-2">
                  <Shield className="w-3.5 h-3.5 text-purple-400" />
                  <span className="font-medium">Commissioner</span>
                  <span className="text-muted-foreground">ritik@gmail.com</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
              </button>
              <button onClick={() => quickLogin('water.dept@nmc.gov.in', 'WaterDept@2026')} className="w-full flex items-center justify-between p-2.5 rounded-lg border border-border hover:bg-secondary transition-colors text-xs">
                <div className="flex items-center gap-2">
                  <Building2 className="w-3.5 h-3.5 text-blue-400" />
                  <span className="font-medium">Water Dept</span>
                  <span className="text-muted-foreground">water.dept@nmc.gov.in</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
              </button>
              <button onClick={() => quickLogin('arjun.sharma@gov.in', 'Citizen@2026')} className="w-full flex items-center justify-between p-2.5 rounded-lg border border-border hover:bg-secondary transition-colors text-xs">
                <div className="flex items-center gap-2">
                  <Users className="w-3.5 h-3.5 text-green-400" />
                  <span className="font-medium">Citizen</span>
                  <span className="text-muted-foreground">arjun.sharma@gov.in</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
              </button>
            </div>
          </div>

          <div className="mt-5 pt-5 border-t border-border text-center">
            <p className="text-sm text-muted-foreground">
              New citizen?{' '}
              <Link to="/signup/citizen" className="text-primary hover:underline font-medium">Create account</Link>
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Dept Admin?{' '}
              <Link to="/signup/admin" className="text-primary hover:underline font-medium">Register department</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
