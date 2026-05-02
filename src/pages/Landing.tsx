import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Zap, Globe, BarChart3, ChevronRight, Building2, Users, FileText, TrendingUp } from 'lucide-react';

const Landing = () => {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-hidden">
      {/* Background grid */}
      <div className="fixed inset-0 pointer-events-none" style={{
        backgroundImage: `radial-gradient(hsl(217 91% 60% / 0.08) 1px, transparent 1px)`,
        backgroundSize: '32px 32px'
      }} />
      
      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-4 border-b border-border">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <Shield className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-bold text-lg tracking-tight">CivicAI</span>
          <span className="text-xs text-muted-foreground px-2 py-0.5 rounded-full border border-border bg-secondary">v2.0</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-sm text-muted-foreground hover:text-foreground transition-colors px-4 py-2">Sign in</Link>
          <Link to="/signup/citizen" className="text-sm bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors font-medium">
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 flex flex-col items-center text-center px-6 pt-20 pb-16">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/30 bg-primary/5 mb-8">
          <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <span className="text-xs font-medium text-primary">AI-Powered Governance Intelligence Platform</span>
        </div>
        
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 max-w-4xl leading-none">
          Smart City{' '}
          <span className="text-transparent bg-clip-text" style={{ backgroundImage: 'var(--gradient-blue)' }}>
            Command Center
          </span>
        </h1>
        
        <p className="text-lg text-muted-foreground max-w-2xl mb-10 leading-relaxed">
          An AI-driven civic intelligence platform that transforms citizen complaints into actionable governance insights. 
          Multilingual. Real-time. Predictive.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center gap-4 mb-16">
          <Link to="/signup/citizen" className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold hover:bg-primary/90 transition-all hover:shadow-lg hover:shadow-primary/20">
            Submit a Complaint <ChevronRight className="w-4 h-4" />
          </Link>
          <Link to="/login" className="flex items-center gap-2 border border-border px-6 py-3 rounded-lg font-semibold hover:bg-secondary transition-colors">
            Admin Login <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Stats bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl w-full">
          {[
            { label: 'Departments Integrated', value: '6' },
            { label: 'Priority Levels', value: '4' },
            { label: 'AI Assisted Routing', value: 'Enabled' },
            { label: 'Multilingual Support', value: '15+' },
          ].map((stat) => (
            <div key={stat.label} className="glass-card p-4 text-center">
              <div className="text-2xl font-bold text-foreground">{stat.value}</div>
              <div className="text-xs text-muted-foreground mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 px-6 py-16 max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-12">Built for Modern Governance</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              icon: Globe,
              title: 'Multilingual Intelligence',
              desc: 'Submit complaints in Hindi, Tamil, Telugu, Bengali, and 15+ languages. AI auto-translates and processes.',
              color: 'hsl(217 91% 60%)',
            },
            {
              icon: Zap,
              title: 'Automated Triage Engine',
              desc: 'Automatically assigns department, priority, and risk scores to streamline resolution workflows.',
              color: 'hsl(38 92% 50%)',
            },
            {
              icon: BarChart3,
              title: 'Command Center Analytics',
              desc: 'Real-time dashboards with department load analysis, urban hotspots, and auto-generated insights.',
              color: 'hsl(142 71% 45%)',
            },
            {
              icon: Shield,
              title: 'Governance Risk Scores',
              desc: 'Every complaint gets a risk score (0-100) based on priority, age, location, and user patterns.',
              color: 'hsl(0 72% 51%)',
            },
            {
              icon: TrendingUp,
              title: 'Triage Performance Tracking',
              desc: 'Admins validate predictions. The system tracks routing success in real-time and improves over time.',
              color: 'hsl(280 100% 60%)',
            },
            {
              icon: Users,
              title: 'Role-Based Access Control',
              desc: 'Super Admin, Department Admins, and Citizens each get a purpose-built interface.',
              color: 'hsl(199 89% 48%)',
            },
          ].map(({ icon: Icon, title, desc, color }) => (
            <div key={title} className="glass-card p-6 hover:glow-border transition-all duration-300 group">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-4" style={{ background: `${color}18`, border: `1px solid ${color}30` }}>
                <Icon className="w-5 h-5" style={{ color }} />
              </div>
              <h3 className="font-semibold mb-2 text-sm">{title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Login section */}
      <section className="relative z-10 px-6 py-16 max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-4">Choose Your Portal</h2>
        <p className="text-center text-muted-foreground mb-10">Three different experiences for three different roles</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: 'Super Admin',
              icon: Shield,
              desc: 'Full platform control, analytics, and user management',
              email: 'ritik@gmail.com',
              badge: 'Commissioner',
              href: '/login',
              color: 'hsl(280 100% 60%)',
            },
            {
              title: 'Dept Admin',
              icon: Building2,
              desc: 'Department-specific complaints, validation, and resolution tracking',
              email: 'water.dept@nmc.gov.in',
              badge: 'Govt. Official',
              href: '/signup/admin',
              color: 'hsl(217 91% 60%)',
            },
            {
              title: 'Citizen',
              icon: Users,
              desc: 'Submit complaints, track status, view resolution updates',
              email: 'arjun.sharma@gov.in',
              badge: 'Instant Access',
              href: '/signup/citizen',
              color: 'hsl(142 71% 45%)',
            },
          ].map(({ title, icon: Icon, desc, badge, href, color }) => (
            <Link key={title} to={href} className="glass-card p-6 hover:glow-border transition-all duration-300 block group">
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: `${color}18`, border: `1px solid ${color}30` }}>
                  <Icon className="w-5 h-5" style={{ color }} />
                </div>
                <span className="text-xs px-2 py-0.5 rounded-full border" style={{ color, borderColor: `${color}40`, background: `${color}10` }}>{badge}</span>
              </div>
              <h3 className="font-bold mb-2">{title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed mb-4">{desc}</p>
              <div className="flex items-center gap-1 text-xs" style={{ color }}>
                <span>Access Portal</span>
                <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border px-6 py-8 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
            <Shield className="w-3 h-3 text-primary-foreground" />
          </div>
          <span className="font-bold text-sm">CivicAI</span>
        </div>
        <p className="text-xs text-muted-foreground">Smart City Governance Intelligence Platform • Government of India</p>
      </footer>
    </div>
  );
};

export default Landing;
