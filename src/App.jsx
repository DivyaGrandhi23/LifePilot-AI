import { useEffect, useState } from 'react'
import { Link, Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { generateDailyPlan, getGeminiConnectionStatus, prioritizeTasksWithGemini } from './services/geminiService'
import './App.css'

const features = [
  {
    title: 'AI Smart Planning',
    description: 'Build realistic plans from your workload, goals, and deadlines in seconds.',
    icon: '✦',
  },
  {
    title: 'Deadline Risk Predictor',
    description: 'Spot at-risk tasks early and get proactive recommendations before problems grow.',
    icon: '⚡',
  },
  {
    title: 'Smart Schedule Generator',
    description: 'Auto-balance focus blocks, meetings, and recovery time for your best week.',
    icon: '🗓️',
  },
  {
    title: 'AI Productivity Coach',
    description: 'Receive personalized nudges, habit guidance, and momentum tracking every day.',
    icon: '🤖',
  },
]

const navigation = [
  { label: 'Dashboard', path: '/dashboard', icon: '◉' },
  { label: 'AI Planner', path: '/planner', icon: '✦' },
  { label: 'Tasks', path: '/tasks', icon: '✓' },
  { label: 'Calendar', path: '/calendar', icon: '☼' },
  { label: 'Notes', path: '/notes', icon: '✎' },
  { label: 'Analytics', path: '/analytics', icon: '◌' },
  { label: 'Daily Focus', path: '/daily-focus', icon: '◎' },
  { label: 'Notifications', path: '/notifications', icon: '✉' },
  { label: 'Profile', path: '/profile', icon: '◍' },
  { label: 'Settings', path: '/settings', icon: '⚙' },
]

const schedule = [
  { time: '09:00', title: 'Deep Work Sprint', type: 'Focus' },
  { time: '11:30', title: 'Product Review', type: 'Meeting' },
  { time: '15:00', title: 'Weekly Planning', type: 'Planning' },
]

const deadlines = [
  { title: 'Launch Deck', time: 'Today · 6:00 PM', risk: 'High' },
  { title: 'AI Prototype Demo', time: 'Tomorrow · 10:30 AM', risk: 'Medium' },
  { title: 'Client Update', time: 'Friday · 4:00 PM', risk: 'Low' },
]

const suggestions = [
  'Move the KPI review to the morning for better focus.',
  'Batch support replies to protect your deep-work window.',
  'Rebalance today’s plan to reduce deadline pressure by 18%.',
]

const priorities = [
  'Finalize the AI Planner workflow',
  'Ship the analytics summary',
  'Prepare the client launch narrative',
]

const activity = [
  { label: 'AI Planner updated', time: '5 min ago' },
  { label: 'Deadline risk lowered', time: '18 min ago' },
  { label: 'Focus session completed', time: '42 min ago' },
]

const notifications = [
  { label: 'Two tasks are slipping behind schedule', tone: 'urgent' },
  { label: 'Your productivity score improved by 7%', tone: 'positive' },
  { label: 'Calendar sync is healthy', tone: 'neutral' },
]

const weeklyBars = [72, 84, 88, 91, 76, 94, 97]
const taskGraph = [30, 44, 51, 57, 63, 72, 84]

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [user, setUser] = useState({ name: 'Ava Chen', email: 'ava@lifepilot.ai' })

  const syncTheme = () => {
    if (typeof window === 'undefined') {
      return
    }

    const storedSettings = window.localStorage.getItem('lifepilot-settings')
    if (!storedSettings) {
      document.documentElement.dataset.theme = 'dark'
      document.body?.setAttribute('data-theme', 'dark')
      return
    }

    try {
      const parsedSettings = JSON.parse(storedSettings)
      const theme = parsedSettings.theme || 'dark'
      document.documentElement.dataset.theme = theme
      document.body?.setAttribute('data-theme', theme)
    } catch {
      document.documentElement.dataset.theme = 'dark'
      document.body?.setAttribute('data-theme', 'dark')
    }
  }

  useEffect(() => {
    syncTheme()
    window.addEventListener('storage', syncTheme)
    window.addEventListener('lifepilot-theme-updated', syncTheme)

    return () => {
      window.removeEventListener('storage', syncTheme)
      window.removeEventListener('lifepilot-theme-updated', syncTheme)
    }
  }, [])

  const handleLogin = (name, email) => {
    setUser({ name, email })
    setIsAuthenticated(true)
  }

  const handleLogout = () => {
    setIsAuthenticated(false)
  }

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<AuthPage type="login" onLogin={handleLogin} />} />
      <Route path="/signup" element={<AuthPage type="register" onLogin={handleLogin} />} />
      <Route path="/register" element={<Navigate to="/signup" replace />} />
      <Route path="/forgot-password" element={<AuthPage type="forgot" />} />
      <Route path="/dashboard" element={<ProtectedRoute isAuthenticated={isAuthenticated}><AppLayout user={user} onLogout={handleLogout}><DashboardPage user={user} /></AppLayout></ProtectedRoute>} />
      <Route path="/planner" element={<ProtectedRoute isAuthenticated={isAuthenticated}><AppLayout user={user} onLogout={handleLogout}><PlannerPage /></AppLayout></ProtectedRoute>} />
      <Route path="/tasks" element={<ProtectedRoute isAuthenticated={isAuthenticated}><AppLayout user={user} onLogout={handleLogout}><TasksPage /></AppLayout></ProtectedRoute>} />
      <Route path="/calendar" element={<ProtectedRoute isAuthenticated={isAuthenticated}><AppLayout user={user} onLogout={handleLogout}><CalendarPage /></AppLayout></ProtectedRoute>} />
      <Route path="/notes" element={<ProtectedRoute isAuthenticated={isAuthenticated}><AppLayout user={user} onLogout={handleLogout}><NotesPage /></AppLayout></ProtectedRoute>} />
      <Route path="/analytics" element={<ProtectedRoute isAuthenticated={isAuthenticated}><AppLayout user={user} onLogout={handleLogout}><AnalyticsPage /></AppLayout></ProtectedRoute>} />
      <Route path="/daily-focus" element={<ProtectedRoute isAuthenticated={isAuthenticated}><AppLayout user={user} onLogout={handleLogout}><DailyFocusPage /></AppLayout></ProtectedRoute>} />
      <Route path="/notifications" element={<ProtectedRoute isAuthenticated={isAuthenticated}><AppLayout user={user} onLogout={handleLogout}><NotificationsPage /></AppLayout></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute isAuthenticated={isAuthenticated}><AppLayout user={user} onLogout={handleLogout}><ProfilePage user={user} /></AppLayout></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute isAuthenticated={isAuthenticated}><AppLayout user={user} onLogout={handleLogout}><SettingsPage /></AppLayout></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

function LandingPage() {
  return (
    <div className="landing-shell">
      <header className="landing-topbar">
        <Link className="brand" to="/">
          <span className="brand-mark">✦</span>
          <span>LifePilot AI</span>
        </Link>
        <nav className="nav-links" aria-label="Primary navigation">
          <a href="#features">Features</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main className="hero-section">
        <div className="hero-copy">
          <p className="eyebrow">AI-powered productivity</p>
          <h1>Never Miss a Deadline Again</h1>
          <p className="hero-subtitle">
            An AI productivity companion that plans, prioritizes, and helps you complete work before deadlines are missed.
          </p>
          <div className="hero-actions">
            <Link className="btn btn-primary" to="/login">
              Get Started
            </Link>
            <a className="btn btn-secondary" href="#features">
              Watch Demo
            </a>
          </div>
          <ul className="hero-highlights">
            <li>Seamless task orchestration</li>
            <li>Calm, focused execution</li>
            <li>Real-time deadline insights</li>
          </ul>
        </div>

        <motion.div className="hero-visual" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <div className="dashboard-card">
            <div className="dashboard-header">
              <span className="dot"></span>
              <span className="dot"></span>
              <span className="dot"></span>
            </div>
            <div className="dashboard-body">
              <div className="mini-card strong">
                <p>Today's Focus</p>
                <h3>3 priority tasks</h3>
              </div>
              <div className="mini-card">
                <p>Deadline Health</p>
                <h3>92% on track</h3>
              </div>
              <div className="mini-card">
                <p>AI Suggestion</p>
                <h3>Shift deep work to 9:00 AM</h3>
              </div>
            </div>
          </div>
        </motion.div>
      </main>

      <section className="features-section" id="features">
        <div className="section-heading">
          <p className="eyebrow">Why teams love LifePilot AI</p>
          <h2>Turn chaos into calm with intelligent planning.</h2>
        </div>

        <div className="feature-grid">
          {features.map((feature) => (
            <motion.article className="feature-card" key={feature.title} whileHover={{ y: -6, scale: 1.01 }} transition={{ duration: 0.2 }}>
              <div className="feature-icon" aria-hidden="true">
                {feature.icon}
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </motion.article>
          ))}
        </div>
      </section>

      <footer className="footer" id="contact">
        <p>LifePilot AI helps ambitious teams stay ahead of every deadline.</p>
      </footer>
    </div>
  )
}

function ProtectedRoute({ isAuthenticated, children }) {
  return isAuthenticated ? children : <Navigate to="/login" replace />
}

function AppLayout({ user, onLogout, children }) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <div className="app-shell">
      <button className="mobile-menu-toggle" onClick={() => setMobileOpen((open) => !open)}>
        ☰
      </button>

      <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'open' : ''}`}>
        <div className="sidebar-top">
          <Link className="brand" to="/dashboard">
            <span className="brand-mark">✦</span>
            <span className="brand-label">LifePilot AI</span>
          </Link>
          <button className="collapse-toggle" onClick={() => setCollapsed((value) => !value)}>
            {collapsed ? '›' : '‹'}
          </button>
        </div>

        <nav className="sidebar-nav">
          {navigation.map((item) => (
            <NavLink key={item.path} to={item.path} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={() => setMobileOpen(false)}>
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="profile-pill">
            <div className="avatar">{user.name.split(' ').map((part) => part[0]).join('').slice(0, 2)}</div>
            <div>
              <strong>{user.name}</strong>
              <p>{user.email}</p>
            </div>
          </div>
          <button className="ghost-btn" onClick={() => { onLogout(); navigate('/login') }}>
            Sign out
          </button>
        </div>
      </aside>

      <div className="content-area">
        <header className="content-header">
          <div>
            <p className="eyebrow">AI Workspace</p>
            <h2>{getPageTitle(location.pathname)}</h2>
          </div>
        </header>

        <main className="page-content">{children}</main>
      </div>
    </div>
  )
}

function getPageTitle(pathname) {
  const map = {
    '/dashboard': 'Dashboard',
    '/planner': 'AI Planner',
    '/tasks': 'Tasks',
    '/calendar': 'Calendar',
    '/notes': 'Notes',
    '/analytics': 'Analytics',
    '/daily-focus': 'Daily Focus',
    '/notifications': 'Notifications',
    '/profile': 'Profile',
    '/settings': 'Settings',
  }

  return map[pathname] || 'Workspace'
}

function AuthPage({ type, onLogin }) {
  const navigate = useNavigate()
  const [email, setEmail] = useState('ava@lifepilot.ai')
  const [name, setName] = useState('Ava Chen')
  const [password, setPassword] = useState('demo1234')
  const [submitted, setSubmitted] = useState(false)

  const isLogin = type === 'login'
  const isForgot = type === 'forgot'

  const handleSubmit = (event) => {
    event.preventDefault()
    setSubmitted(true)

    if (onLogin) {
      onLogin(name || 'Ava Chen', email || 'ava@lifepilot.ai')
      navigate('/dashboard')
    }
  }

  return (
    <div className="auth-page">
      <motion.div className="auth-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="auth-card-header">
          <Link className="brand" to="/">
            <span className="brand-mark">✦</span>
            <span>LifePilot AI</span>
          </Link>
          <h2>{isForgot ? 'Reset password' : isLogin ? 'Welcome back' : 'Create your account'}</h2>
          <p>
            {isForgot
              ? 'Enter your email and we will guide you back to your flow.'
              : isLogin
                ? 'Sign in to your AI productivity workspace.'
                : 'Launch a premium planning experience in seconds.'}
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {!isLogin && !isForgot && (
            <label>
              Full name
              <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Alex Morgan" />
            </label>
          )}
          <label>
            Email
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@company.com" />
          </label>
          {!isForgot && (
            <label>
              Password
              <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="••••••••" />
            </label>
          )}

          <button className="btn btn-primary auth-submit" type="submit">
            {isForgot ? 'Send reset link' : isLogin ? 'Sign in' : 'Create account'}
          </button>
        </form>

        {submitted && !isForgot && (
          <p className="success-copy">Demo auth ready. You are being directed into your workspace.</p>
        )}

        <div className="auth-footer">
          {isLogin ? (
            <>
              <Link to="/forgot-password">Forgot password?</Link>
              <Link to="/signup">Create account</Link>
            </>
          ) : isForgot ? (
            <Link to="/login">Back to sign in</Link>
          ) : (
            <Link to="/login">Already have an account?</Link>
          )}
        </div>
      </motion.div>
    </div>
  )
}

function PageHeader({ title, subtitle, badge }) {
  return (
    <div className="page-header">
      <div>
        <p className="eyebrow">{badge}</p>
        <h3>{title}</h3>
      </div>
      <p>{subtitle}</p>
    </div>
  )
}

function GlassCard({ children, className = '', compact = false }) {
  return <motion.div className={`glass-card ${compact ? 'compact' : ''} ${className}`.trim()} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>{children}</motion.div>
}

function ProgressRing({ value }) {
  const radius = 44
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (value / 100) * circumference

  return (
    <div className="progress-ring-wrap">
      <svg className="progress-ring" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r={radius} className="ring-bg" />
        <circle cx="60" cy="60" r={radius} className="ring-progress" strokeDasharray={circumference} strokeDashoffset={offset} />
      </svg>
      <div className="progress-ring-center">
        <strong>{value}%</strong>
        <span>Score</span>
      </div>
    </div>
  )
}

function DashboardPage({ user }) {
  return (
    <div className="dashboard-grid">
      <GlassCard className="welcome-card">
        <div>
          <p className="eyebrow">Welcome back</p>
          <h3>Good morning, {user.name.split(' ')[0]}.</h3>
          <p>Your focus is aligned with the most important work and your deadlines are healthier than yesterday.</p>
        </div>
        <div className="welcome-badge">✦ Premium intelligence</div>
      </GlassCard>

      <GlassCard className="score-card">
        <div className="score-card-top">
          <div>
            <p className="eyebrow">Productivity Score</p>
            <h3>92 / 100</h3>
          </div>
          <ProgressRing value={92} />
        </div>
        <p className="muted">Momentum is strong. Your AI planner is protecting your best work hours.</p>
      </GlassCard>

      <GlassCard className="schedule-card">
        <PageHeader title="Today's Schedule" subtitle="A calm order for your day." badge="Live plan" />
        <ul className="list-stack">
          {schedule.map((item) => (
            <li key={item.time}>
              <span>{item.time}</span>
              <div>
                <strong>{item.title}</strong>
                <p>{item.type}</p>
              </div>
            </li>
          ))}
        </ul>
      </GlassCard>

      <GlassCard className="deadlines-card">
        <PageHeader title="Upcoming Deadlines" subtitle="Priority risk stays under control." badge="Risk monitor" />
        <ul className="list-stack">
          {deadlines.map((item) => (
            <li key={item.title}>
              <div>
                <strong>{item.title}</strong>
                <p>{item.time}</p>
              </div>
              <span className={`chip ${item.risk.toLowerCase()}`}>{item.risk}</span>
            </li>
          ))}
        </ul>
      </GlassCard>

      <GlassCard className="suggestions-card">
        <PageHeader title="AI Suggestions" subtitle="Adaptive guidance from your copilot." badge="AI insight" />
        <ul className="bullet-list">
          {suggestions.map((suggestion) => <li key={suggestion}>{suggestion}</li>)}
        </ul>
      </GlassCard>

      <GlassCard className="focus-card">
        <PageHeader title="Daily Focus" subtitle="A calm, high-leverage plan for your next work block." badge="Momentum" />
        <div className="content-block">
          <h4>Today’s deep work window</h4>
          <p>09:00 – 10:30 · Strategy synthesis · Gemini-ready AI briefing</p>
        </div>
      </GlassCard>

      <GlassCard className="priorities-card">
        <PageHeader title="Smart Priorities" subtitle="Most valuable next moves." badge="Focus" />
        <ul className="bullet-list">
          {priorities.map((priority) => <li key={priority}>{priority}</li>)}
        </ul>
      </GlassCard>

      <GlassCard className="chart-card">
        <PageHeader title="Weekly Productivity Chart" subtitle="Your momentum is trending upward." badge="Performance" />
        <div className="bar-chart">
          {weeklyBars.map((value, index) => (
            <div key={`${value}-${index}`} className="bar-column">
              <div className="bar-fill" style={{ height: `${value}%` }} />
              <span>{['M', 'T', 'W', 'T', 'F', 'S', 'S'][index]}</span>
            </div>
          ))}
        </div>
      </GlassCard>

      <GlassCard className="graph-card">
        <PageHeader title="Task Completion Graph" subtitle="Consistent execution over time." badge="Momentum" />
        <svg viewBox="0 0 280 140" className="line-chart">
          <path d="M0 110 C30 90, 45 74, 70 78 S115 100, 140 88 S200 50, 220 52 S250 70, 280 20" />
          <path className="fill-path" d="M0 110 C30 90, 45 74, 70 78 S115 100, 140 88 S200 50, 220 52 S250 70, 280 20 L280 140 L0 140 Z" />
        </svg>
      </GlassCard>

      <GlassCard className="notifications-card">
        <PageHeader title="Notifications" subtitle="Signals that need your attention." badge="Alerts" />
        <ul className="stack-list">
          {notifications.map((item) => <li key={item.label} className={item.tone}>{item.label}</li>)}
        </ul>
      </GlassCard>

      <GlassCard className="activity-card">
        <PageHeader title="Recent Activity" subtitle="Your AI assistant logged recent wins." badge="Activity" />
        <ul className="stack-list">
          {activity.map((item) => (
            <li key={item.label}>
              <strong>{item.label}</strong>
              <p>{item.time}</p>
            </li>
          ))}
        </ul>
      </GlassCard>

      <GlassCard className="timer-card">
        <PageHeader title="Focus Timer" subtitle="Protect your next deep-work block." badge="Deep work" />
        <div className="timer-wrap">
          <div className="timer-display">25:00</div>
          <button className="btn btn-primary">Start Session</button>
        </div>
      </GlassCard>

      <GlassCard className="actions-card">
        <PageHeader title="Quick Actions" subtitle="Jump into your most useful flows." badge="Shortcuts" />
        <div className="quick-actions">
          <Link className="action-pill" to="/planner">Plan my day</Link>
          <Link className="action-pill" to="/tasks">Review tasks</Link>
          <Link className="action-pill" to="/analytics">Open analytics</Link>
        </div>
      </GlassCard>
    </div>
  )
}

function PlannerPage() {
  const [formState, setFormState] = useState({
    goals: 'Finish the launch deck and prepare the demo',
    deadlines: 'Client review on Friday, prototype demo on Monday',
    hours: '4 focused hours today, 2 hours tomorrow',
    priorities: 'Ship analytics summary, refine onboarding flow, prepare investor notes',
  })
  const [plan, setPlan] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormState((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setPlan(null)

    try {
      const aiPlan = await generateDailyPlan(formState)
      setPlan(aiPlan)
    } finally {
      setLoading(false)
    }
  }

  return (
    <GlassCard>
      <PageHeader title="AI Planner" subtitle="Turn your goals and deadlines into a polished daily schedule." badge="Planning" />

      <form className="planner-form" onSubmit={handleSubmit}>
        <label>
          Goals
          <textarea name="goals" value={formState.goals} onChange={handleChange} rows="3" />
        </label>
        <label>
          Deadlines
          <textarea name="deadlines" value={formState.deadlines} onChange={handleChange} rows="3" />
        </label>
        <label>
          Available study/work hours
          <textarea name="hours" value={formState.hours} onChange={handleChange} rows="3" />
        </label>
        <label>
          Priority tasks
          <textarea name="priorities" value={formState.priorities} onChange={handleChange} rows="3" />
        </label>

        <button className="btn btn-primary" type="submit" disabled={loading}>
          {loading ? 'Generating plan…' : 'Generate Plan'}
        </button>
      </form>

      {loading && <div className="status-card">Generating your daily plan with Gemini…</div>}
      {plan && (
        <motion.div className="plan-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <h4>AI-generated daily schedule</h4>
          {plan.fallback ? <p className="eyebrow">Offline AI Plan</p> : null}
          <p>{plan.text}</p>
        </motion.div>
      )}
    </GlassCard>
  )
}

function TasksPage() {
  const [tasks, setTasks] = useState(() => {
    if (typeof window === 'undefined') {
      return []
    }

    const storedTasks = window.localStorage.getItem('lifepilot-tasks')
    if (storedTasks) {
      try {
        return JSON.parse(storedTasks)
      } catch {
        return []
      }
    }

    return [
      { id: crypto.randomUUID(), title: 'Prepare launch review deck', category: 'Product', priority: 'High', deadline: '2026-06-30', completed: false, explanation: '' },
      { id: crypto.randomUUID(), title: 'Refine onboarding flow', category: 'Design', priority: 'Medium', deadline: '2026-07-02', completed: false, explanation: '' },
      { id: crypto.randomUUID(), title: 'Ship analytics summary', category: 'Growth', priority: 'High', deadline: '2026-06-29', completed: true, explanation: '' },
      { id: crypto.randomUUID(), title: 'Inbox cleanup', category: 'Ops', priority: 'Low', deadline: '2026-07-03', completed: false, explanation: '' },
    ]
  })
  const [formState, setFormState] = useState({ title: '', category: 'Product', priority: 'Medium', deadline: '' })
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState('')
  const [statusType, setStatusType] = useState('info')
  const [filter, setFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    window.localStorage.setItem('lifepilot-tasks', JSON.stringify(tasks))
  }, [tasks])

  const resetForm = () => {
    setFormState({ title: '', category: 'Product', priority: 'Medium', deadline: '' })
    setEditingId(null)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!formState.title.trim()) {
      setStatus('Task title is required.')
      setStatusType('error')
      return
    }

    if (editingId) {
      setTasks((current) => current.map((task) => (task.id === editingId ? { ...task, ...formState, title: formState.title.trim(), completed: task.completed } : task)))
      setStatus('Task updated.')
    } else {
      setTasks((current) => [...current, { id: crypto.randomUUID(), ...formState, title: formState.title.trim(), completed: false, explanation: '' }])
      setStatus('Task added.')
    }

    resetForm()
    setStatusType('info')
  }

  const handleDelete = (id) => {
    setTasks((current) => current.filter((task) => task.id !== id))
    if (editingId === id) {
      resetForm()
    }
    setStatus('Task removed.')
    setStatusType('info')
  }

  const handleToggleComplete = (id) => {
    setTasks((current) => current.map((task) => (task.id === id ? { ...task, completed: !task.completed } : task)))
  }

  const startEdit = (task) => {
    setEditingId(task.id)
    setFormState({ title: task.title, category: task.category, priority: task.priority, deadline: task.deadline })
  }

  const handlePrioritize = async () => {
    if (!tasks.length) {
      setStatus('Add at least one task before prioritizing.')
      setStatusType('error')
      return
    }

    setLoading(true)
    setStatus('Analyzing urgency, deadlines, importance, and workload with Gemini…')
    setStatusType('info')

    try {
      const prioritized = await prioritizeTasksWithGemini(tasks)
      setTasks((current) => {
        const taskMap = new Map(current.map((task) => [task.id, task]))
        const updated = prioritized.map((item) => {
          const existing = taskMap.get(item.id)
          return existing ? { ...existing, priority: item.priority, explanation: item.reason } : null
        }).filter(Boolean)
        const remaining = current.filter((task) => !prioritized.some((item) => item.id === task.id))
        return [...updated, ...remaining]
      })
      setStatus('Tasks reordered with Gemini insights.')
      setStatusType('info')
    } catch (error) {
      setStatus(error.message || 'Gemini prioritization failed.')
      setStatusType('error')
    } finally {
      setLoading(false)
    }
  }

  const completedCount = tasks.filter((task) => task.completed).length
  const progressPercent = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0

  const filteredTasks = tasks.filter((task) => {
    const matchesStatus = filter === 'all' || (filter === 'pending' && !task.completed) || (filter === 'completed' && task.completed)
    const query = searchTerm.trim().toLowerCase()
    const matchesSearch = !query || task.title.toLowerCase().includes(query)

    return matchesStatus && matchesSearch
  })

  const visibleTasks = [...filteredTasks].sort((a, b) => {
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1
    }

    const deadlineA = a.deadline ? new Date(a.deadline).getTime() : Number.POSITIVE_INFINITY
    const deadlineB = b.deadline ? new Date(b.deadline).getTime() : Number.POSITIVE_INFINITY

    if (deadlineA !== deadlineB) {
      return deadlineA - deadlineB
    }

    const priorityRank = { High: 0, Medium: 1, Low: 2 }
    if (priorityRank[a.priority] !== priorityRank[b.priority]) {
      return priorityRank[a.priority] - priorityRank[b.priority]
    }

    return a.title.localeCompare(b.title)
  })

  return (
    <GlassCard>
      <PageHeader title="Smart Task Manager" subtitle="Create, organize, and prioritize work with Gemini-powered clarity." badge="Execution" />

      <div className="tasks-shell">
        <div className="tasks-progress-card">
          <div className="tasks-progress-copy">
            <p className="eyebrow">Task progress</p>
            <h4>{completedCount}/{tasks.length} tasks completed</h4>
            <p>Stay on top of important work with a clear view of momentum and urgency.</p>
          </div>
          <div className="tasks-progress-track" aria-label="Task completion progress">
            <span style={{ width: `${progressPercent}%` }} />
          </div>
          <div className="tasks-progress-meta">
            <span>{progressPercent}% complete</span>
            <span>{tasks.length - completedCount} pending</span>
          </div>
        </div>

        <div className="tasks-toolbar">
          <div className="tasks-filters" role="tablist" aria-label="Task filters">
            {['all', 'pending', 'completed'].map((option) => (
              <button key={option} className={`filter-chip ${filter === option ? 'active' : ''}`} type="button" onClick={() => setFilter(option)}>
                {option === 'all' ? 'All tasks' : option === 'pending' ? 'Pending tasks' : 'Completed tasks'}
              </button>
            ))}
          </div>

          <label className="tasks-search">
            <span>Search</span>
            <input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search by title" />
          </label>
        </div>
        <form className="tasks-form" onSubmit={handleSubmit}>
          <div className="tasks-form-grid">
            <label>
              Task title
              <input value={formState.title} onChange={(event) => setFormState((current) => ({ ...current, title: event.target.value }))} placeholder="Write the task" />
            </label>
            <label>
              Category
              <input value={formState.category} onChange={(event) => setFormState((current) => ({ ...current, category: event.target.value }))} placeholder="Work, Study, Product..." />
            </label>
            <label>
              Priority
              <select value={formState.priority} onChange={(event) => setFormState((current) => ({ ...current, priority: event.target.value }))}>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </label>
            <label>
              Deadline
              <input type="date" value={formState.deadline} onChange={(event) => setFormState((current) => ({ ...current, deadline: event.target.value }))} />
            </label>
          </div>

          <div className="tasks-actions">
            <button className="btn btn-primary" type="submit">{editingId ? 'Save task' : 'Add task'}</button>
            {editingId ? <button className="btn btn-secondary" type="button" onClick={resetForm}>Cancel</button> : null}
            <button className="btn btn-secondary" type="button" onClick={handlePrioritize} disabled={loading}>
              {loading ? 'Prioritizing…' : 'Prioritize with Gemini'}
            </button>
          </div>
        </form>

        {status ? <div className={`status-card ${statusType === 'error' ? 'error' : ''}`}>{status}</div> : null}

        <div className="tasks-list">
          {visibleTasks.length ? visibleTasks.map((task) => (
            <motion.article className={`task-card ${task.completed ? 'completed' : ''}`} key={task.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              <div className="task-main">
                <label className="task-checkbox">
                  <input type="checkbox" checked={task.completed} onChange={() => handleToggleComplete(task.id)} />
                  <span className="task-title">{task.title}</span>
                </label>
                <div className="task-meta">
                  <span className={`task-pill ${task.priority.toLowerCase()}`}>{task.priority}</span>
                  <span className="task-pill neutral">{task.category}</span>
                  {task.deadline ? <span className="task-pill neutral">Due {task.deadline}</span> : null}
                </div>
              </div>

              {task.explanation ? <p className="task-explanation">{task.explanation}</p> : null}

              <div className="task-actions">
                <button className="ghost-btn" type="button" onClick={() => startEdit(task)}>Edit</button>
                <button className="ghost-btn" type="button" onClick={() => handleDelete(task.id)}>Delete</button>
              </div>
            </motion.article>
          )) : <div className="status-card">No tasks match this view yet.</div>}
        </div>
      </div>
    </GlassCard>
  )
}

function CalendarPage() {
  const [viewDate, setViewDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [events, setEvents] = useState(() => {
    if (typeof window === 'undefined') {
      return []
    }

    const storedEvents = window.localStorage.getItem('lifepilot-calendar-events')
    if (storedEvents) {
      try {
        return JSON.parse(storedEvents)
      } catch {
        return []
      }
    }

    const storedTasks = window.localStorage.getItem('lifepilot-tasks')
    if (storedTasks) {
      try {
        const tasks = JSON.parse(storedTasks)
        return tasks.filter((task) => task.deadline).map((task) => ({
          id: task.id,
          title: task.title,
          dateKey: task.deadline,
          priority: task.priority,
          category: task.category,
        }))
      } catch {
        return []
      }
    }

    return []
  })

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }

    const storedEvents = window.localStorage.getItem('lifepilot-calendar-events')
    if (storedEvents) {
      try {
        setEvents(JSON.parse(storedEvents))
      } catch {
        setEvents([])
      }
      return
    }

    const storedTasks = window.localStorage.getItem('lifepilot-tasks')
    if (storedTasks) {
      try {
        const tasks = JSON.parse(storedTasks)
        const derivedEvents = tasks.filter((task) => task.deadline).map((task) => ({
          id: task.id,
          title: task.title,
          dateKey: task.deadline,
          priority: task.priority,
          category: task.category,
        }))
        setEvents(derivedEvents)
      } catch {
        setEvents([])
      }
    }
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }

    window.localStorage.setItem('lifepilot-calendar-events', JSON.stringify(events))
  }, [events])

  const monthLabel = viewDate.toLocaleDateString('en', { month: 'long', year: 'numeric' })
  const selectedKey = toDateKey(selectedDate)
  const todayKey = toDateKey(new Date())

  const daysInMonth = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0).getDate()
  const firstDayOffset = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1).getDay()
  const totalCells = Math.ceil((firstDayOffset + daysInMonth) / 7) * 7

  const calendarDays = Array.from({ length: totalCells }, (_, index) => {
    const dayNumber = index - firstDayOffset + 1
    const dayDate = new Date(viewDate.getFullYear(), viewDate.getMonth(), dayNumber)
    const isCurrentMonth = dayNumber > 0 && dayNumber <= daysInMonth

    return {
      date: dayDate,
      dateKey: toDateKey(dayDate),
      isCurrentMonth,
      isToday: isSameDay(dayDate, new Date()),
    }
  })

  const selectedEvents = events.filter((event) => event.dateKey === selectedKey)

  const goToPreviousMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1))
  }

  const goToNextMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1))
  }

  return (
    <GlassCard>
      <PageHeader title="Calendar" subtitle="A modern view of deadlines, focus blocks, and delivery momentum." badge="Schedule" />

      <div className="calendar-shell">
        <motion.div className="calendar-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
          <div className="calendar-toolbar">
            <div>
              <p className="eyebrow">Productivity calendar</p>
              <h3>{monthLabel}</h3>
            </div>
            <div className="calendar-nav">
              <button className="ghost-btn" type="button" onClick={goToPreviousMonth}>Previous Month</button>
              <button className="ghost-btn" type="button" onClick={() => {
                setViewDate(new Date())
                setSelectedDate(new Date())
              }}>Today</button>
              <button className="ghost-btn" type="button" onClick={goToNextMonth}>Next Month</button>
            </div>
          </div>

          <div className="calendar-weekdays">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>

          <div className="calendar-grid">
            {calendarDays.map((day) => {
              const dayEvents = events.filter((event) => event.dateKey === day.dateKey)
              const isSelected = selectedKey === day.dateKey

              return (
                <motion.button
                  key={day.dateKey}
                  type="button"
                  className={`calendar-day ${day.isCurrentMonth ? '' : 'muted'} ${isSelected ? 'active' : ''} ${day.isToday ? 'today' : ''}`}
                  onClick={() => setSelectedDate(day.date)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                >
                  <span className="calendar-day-number">{day.date.getDate()}</span>
                  {dayEvents.length ? (
                    <div className="calendar-day-events">
                      {dayEvents.slice(0, 3).map((event) => (
                        <span key={`${event.id}-${event.title}`} className={`event-dot ${priorityClass(event.priority)}`} />
                      ))}
                    </div>
                  ) : null}
                </motion.button>
              )
            })}
          </div>
        </motion.div>

        <motion.div className="calendar-side-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: 0.05 }}>
          <div className="calendar-side-header">
            <div>
              <p className="eyebrow">Due on</p>
              <h3>{selectedDate.toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })}</h3>
            </div>
            <span className="calendar-date-badge">{selectedEvents.length} task{selectedEvents.length === 1 ? '' : 's'}</span>
          </div>

          {selectedEvents.length ? (
            <div className="calendar-event-list">
              {selectedEvents.map((event) => (
                <div key={`${event.id}-${event.dateKey}`} className="calendar-event-item">
                  <div className="calendar-event-title-row">
                    <span className={`event-dot ${priorityClass(event.priority)}`} />
                    <strong>{event.title}</strong>
                  </div>
                  <p>{event.category || 'Deadline'}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="status-card">No tasks are scheduled for this day.</div>
          )}
        </motion.div>
      </div>
    </GlassCard>
  )
}

function toDateKey(date) {
  const year = date.getFullYear()
  const month = `${date.getMonth() + 1}`.padStart(2, '0')
  const day = `${date.getDate()}`.padStart(2, '0')
  return `${year}-${month}-${day}`
}

function isSameDay(first, second) {
  return first.getFullYear() === second.getFullYear() && first.getMonth() === second.getMonth() && first.getDate() === second.getDate()
}

function priorityClass(priority) {
  if (priority === 'High') {
    return 'high'
  }

  if (priority === 'Medium') {
    return 'medium'
  }

  return 'low'
}

function AnalyticsPage() {
  const [tasks, setTasks] = useState(() => {
    if (typeof window === 'undefined') {
      return []
    }

    const storedTasks = window.localStorage.getItem('lifepilot-tasks')
    if (storedTasks) {
      try {
        return JSON.parse(storedTasks)
      } catch {
        return []
      }
    }

    return []
  })
  const [completionHistory, setCompletionHistory] = useState(() => {
    if (typeof window === 'undefined') {
      return {}
    }

    const storedHistory = window.localStorage.getItem('lifepilot-task-history')
    if (storedHistory) {
      try {
        return JSON.parse(storedHistory)
      } catch {
        return {}
      }
    }

    return {}
  })

  useEffect(() => {
    const syncAnalytics = () => {
      if (typeof window === 'undefined') {
        return
      }

      const storedTasks = window.localStorage.getItem('lifepilot-tasks')
      const storedHistory = window.localStorage.getItem('lifepilot-task-history')

      if (storedTasks) {
        try {
          setTasks(JSON.parse(storedTasks))
        } catch {
          setTasks([])
        }
      } else {
        setTasks([])
      }

      if (storedHistory) {
        try {
          setCompletionHistory(JSON.parse(storedHistory))
        } catch {
          setCompletionHistory({})
        }
      } else {
        setCompletionHistory({})
      }
    }

    syncAnalytics()
    window.addEventListener('lifepilot-tasks-updated', syncAnalytics)
    window.addEventListener('storage', syncAnalytics)
    window.addEventListener('focus', syncAnalytics)

    return () => {
      window.removeEventListener('lifepilot-tasks-updated', syncAnalytics)
      window.removeEventListener('storage', syncAnalytics)
      window.removeEventListener('focus', syncAnalytics)
    }
  }, [])

  const completedTasks = tasks.filter((task) => task.completed).length
  const pendingTasks = tasks.length - completedTasks
  const completionPercentage = tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0
  const weeklyData = getWeeklyCompletionData(completionHistory)
  const weeklyCompletedTotal = weeklyData.reduce((sum, value) => sum + value, 0)
  const weeklyStreak = getWeeklyStreak(weeklyData)
  const productivityScore = tasks.length
    ? Math.min(100, Math.round((completionPercentage * 0.75) + Math.min(20, weeklyStreak * 2) + (weeklyCompletedTotal > 0 ? 5 : 0)))
    : 0

  const pieSegments = [
    { label: 'Completed', value: completedTasks, color: '#8b5cf6' },
    { label: 'Pending', value: pendingTasks, color: '#f59e0b' },
  ]

  return (
    <GlassCard>
      <PageHeader title="Analytics" subtitle="Monitor momentum, completion health, and weekly focus with live task insights." badge="Signals" />

      <div className="analytics-shell">
        <div className="analytics-stats-grid">
          {[
            { label: 'Total Tasks', value: tasks.length, accent: 'blue' },
            { label: 'Completed Tasks', value: completedTasks, accent: 'purple' },
            { label: 'Pending Tasks', value: pendingTasks, accent: 'orange' },
            { label: 'Completion %', value: `${completionPercentage}%`, accent: 'green' },
          ].map((card) => (
            <motion.div className={`analytics-stat-card ${card.accent}`} key={card.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
              <p>{card.label}</p>
              <strong>{card.value}</strong>
            </motion.div>
          ))}
        </div>

        <div className="analytics-score-row">
          <motion.div className="analytics-score-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
            <p className="eyebrow">Current productivity score</p>
            <h3>{productivityScore}/100</h3>
            <p>Momentum is {productivityScore >= 80 ? 'strong' : productivityScore >= 60 ? 'steady' : 'building'} across your active priorities.</p>
          </motion.div>

          <motion.div className="analytics-score-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: 0.05 }}>
            <p className="eyebrow">Weekly streak</p>
            <h3>{weeklyStreak} day{weeklyStreak === 1 ? '' : 's'}</h3>
            <p>Consistent execution is keeping your calendar and priorities aligned.</p>
          </motion.div>
        </div>

        <div className="analytics-charts-grid">
          <motion.div className="analytics-chart-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: 0.08 }}>
            <div className="analytics-chart-header">
              <h4>Completion mix</h4>
              <span>{completedTasks}/{tasks.length} done</span>
            </div>
            <div className="analytics-pie-wrap">
              <svg viewBox="0 0 140 140" className="analytics-pie">
                <circle cx="70" cy="70" r="54" className="analytics-pie-bg" />
                <circle
                  cx="70"
                  cy="70"
                  r="54"
                  className="analytics-pie-progress"
                  strokeDasharray={`${(completionPercentage / 100) * 339.12} 339.12`}
                />
              </svg>
              <div className="analytics-pie-center">
                <strong>{completionPercentage}%</strong>
                <span>complete</span>
              </div>
            </div>
            <div className="analytics-legend">
              {pieSegments.map((segment) => (
                <div key={segment.label} className="analytics-legend-item">
                  <span className="legend-dot" style={{ background: segment.color }} />
                  <span>{segment.label}</span>
                  <strong>{segment.value}</strong>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div className="analytics-chart-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: 0.1 }}>
            <div className="analytics-chart-header">
              <h4>Completed over last 7 days</h4>
              <span>{weeklyCompletedTotal} total</span>
            </div>
            <div className="analytics-bars">
              {weeklyData.map((value, index) => (
                <div key={`${value}-${index}`} className="analytics-bar-group">
                  <div className="analytics-bar-track">
                    <div className="analytics-bar-fill" style={{ height: `${Math.max(8, (value / Math.max(1, Math.max(...weeklyData))) * 100)}%` }} />
                  </div>
                  <span>{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][index]}</span>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div className="analytics-chart-card wide" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: 0.12 }}>
            <div className="analytics-chart-header">
              <h4>Productivity trend</h4>
              <span>Last 7 days</span>
            </div>
            <svg viewBox="0 0 320 140" className="analytics-line-chart">
              <line x1="20" y1="110" x2="300" y2="110" className="analytics-grid-line" />
              <line x1="20" y1="70" x2="300" y2="70" className="analytics-grid-line" />
              <line x1="20" y1="30" x2="300" y2="30" className="analytics-grid-line" />
              <polyline
                fill="none"
                stroke="#8b5cf6"
                strokeWidth="3"
                points={getChartPoints(weeklyData)}
              />
              {weeklyData.map((value, index) => {
                const x = 20 + index * 45
                const y = 110 - (value / Math.max(1, Math.max(...weeklyData))) * 70
                return <circle key={`${value}-${index}`} cx={x} cy={y} r="4" className="analytics-point" />
              })}
            </svg>
          </motion.div>
        </div>
      </div>
    </GlassCard>
  )
}

function getWeeklyCompletionData(history) {
  const values = []
  const today = new Date()

  for (let index = 6; index >= 0; index -= 1) {
    const date = new Date(today)
    date.setDate(today.getDate() - index)
    const key = date.toISOString().slice(0, 10)
    values.push(history[key] || 0)
  }

  return values
}

function getWeeklyStreak(values) {
  let streak = 0

  for (let index = values.length - 1; index >= 0; index -= 1) {
    if (values[index] > 0) {
      streak += 1
    } else {
      break
    }
  }

  return streak
}

function getChartPoints(values) {
  const max = Math.max(1, ...values)
  return values.map((value, index) => `${20 + index * 45},${110 - (value / max) * 70}`).join(' ')
}

function NotesPage() {
  const initialNotes = [
    {
      id: crypto.randomUUID(),
      title: 'Gemini-ready planning prompt',
      content: 'Capture goals, constraints, and deadlines so future AI suggestions stay sharp and contextual.',
      category: 'Work',
      color: 'blue',
      pinned: true,
      favorite: true,
      createdAt: new Date().toISOString(),
      lastEdited: new Date().toISOString(),
    },
    {
      id: crypto.randomUUID(),
      title: 'Weekly reflection',
      content: 'Log what worked, what stalled, and what should be compressed into the next sprint.',
      category: 'Ideas',
      color: 'green',
      pinned: false,
      favorite: false,
      createdAt: new Date().toISOString(),
      lastEdited: new Date().toISOString(),
    },
    {
      id: crypto.randomUUID(),
      title: 'Decision log',
      content: 'Store product choices, rationale, and follow-up actions for quick team alignment.',
      category: 'Personal',
      color: 'purple',
      pinned: false,
      favorite: true,
      createdAt: new Date().toISOString(),
      lastEdited: new Date().toISOString(),
    },
  ]

  const [notes, setNotes] = useState(() => {
    if (typeof window === 'undefined') {
      return initialNotes
    }

    const storedNotes = window.localStorage.getItem('lifepilot-notes')
    if (storedNotes) {
      try {
        return JSON.parse(storedNotes)
      } catch {
        return initialNotes
      }
    }

    return initialNotes
  })
  const [draft, setDraft] = useState({ id: null, title: '', content: '', category: 'Personal', color: 'blue', pinned: false, favorite: false })
  const [editingId, setEditingId] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }

    window.localStorage.setItem('lifepilot-notes', JSON.stringify(notes))
  }, [notes])

  const resetDraft = () => {
    setDraft({ id: null, title: '', content: '', category: 'Personal', color: 'blue', pinned: false, favorite: false })
    setEditingId(null)
  }

  const handleSave = (event) => {
    event.preventDefault()
    const title = draft.title.trim()
    const content = draft.content.trim()

    if (!title && !content) {
      return
    }

    const now = new Date().toISOString()

    if (editingId) {
      setNotes((current) => current.map((note) => (note.id === editingId ? { ...note, title: title || 'Untitled note', content, category: draft.category, color: draft.color, pinned: note.pinned, favorite: note.favorite, lastEdited: now } : note)))
    } else {
      setNotes((current) => [
        {
          id: crypto.randomUUID(),
          title: title || 'Untitled note',
          content,
          category: draft.category,
          color: draft.color,
          pinned: false,
          favorite: false,
          createdAt: now,
          lastEdited: now,
        },
        ...current,
      ])
    }

    resetDraft()
  }

  const handleDelete = (id) => {
    if (!window.confirm('Delete this note?')) {
      return
    }

    setNotes((current) => current.filter((note) => note.id !== id))
    if (editingId === id) {
      resetDraft()
    }
  }

  const togglePin = (id) => {
    setNotes((current) => current.map((note) => (note.id === id ? { ...note, pinned: !note.pinned } : note)))
  }

  const toggleFavorite = (id) => {
    setNotes((current) => current.map((note) => (note.id === id ? { ...note, favorite: !note.favorite } : note)))
  }

  const startEdit = (note) => {
    setEditingId(note.id)
    setDraft({ id: note.id, title: note.title, content: note.content, category: note.category, color: note.color, pinned: note.pinned, favorite: note.favorite })
  }

  const filteredNotes = [...notes]
    .filter((note) => {
      const query = searchTerm.trim().toLowerCase()
      if (!query) {
        return true
      }

      return note.title.toLowerCase().includes(query) || note.content.toLowerCase().includes(query)
    })
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || new Date(b.lastEdited) - new Date(a.lastEdited))

  return (
    <GlassCard>
      <PageHeader title="Notes" subtitle="A premium workspace for ideas, reflections, and AI-ready context." badge="Context" />

      <div className="notes-shell">
        <motion.div className="notes-editor-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
          <div className="notes-editor-header">
            <div>
              <p className="eyebrow">{editingId ? 'Edit note' : 'Create note'}</p>
              <h3>{editingId ? 'Refine your note' : 'Capture a new idea'}</h3>
            </div>
            <button className="btn btn-secondary" type="button" disabled>Summarize with AI</button>
          </div>

          <form className="notes-form" onSubmit={handleSave}>
            <div className="notes-form-grid">
              <label>
                Title
                <input value={draft.title} onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))} placeholder="Give your note a title" maxLength={80} />
              </label>
              <label>
                Category
                <select value={draft.category} onChange={(event) => setDraft((current) => ({ ...current, category: event.target.value }))}>
                  <option value="Personal">Personal</option>
                  <option value="Study">Study</option>
                  <option value="Work">Work</option>
                  <option value="Ideas">Ideas</option>
                </select>
              </label>
            </div>

            <div className="notes-color-picker">
              {['blue', 'green', 'yellow', 'purple'].map((color) => (
                <button key={color} type="button" className={`color-swatch ${color} ${draft.color === color ? 'active' : ''}`} onClick={() => setDraft((current) => ({ ...current, color }))} aria-label={`Use ${color} color`} />
              ))}
            </div>

            <label>
              Note content
              <textarea value={draft.content} onChange={(event) => setDraft((current) => ({ ...current, content: event.target.value }))} placeholder="Write down your thoughts, decisions, or meeting notes" rows="8" maxLength={1600} />
            </label>

            <div className="notes-meta-row">
              <span className="char-counter">Title {draft.title.length}/80 • Body {draft.content.length}/1600</span>
              <div className="notes-actions">
                <button className="btn btn-primary" type="submit">{editingId ? 'Save changes' : 'Save note'}</button>
                {editingId ? (
                  <button className="btn btn-secondary" type="button" onClick={resetDraft}>Cancel</button>
                ) : null}
              </div>
            </div>
          </form>
        </motion.div>

        <motion.div className="notes-list-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: 0.05 }}>
          <div className="notes-toolbar">
            <label className="notes-search">
              <span>Search notes</span>
              <input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search by title or content" />
            </label>
            <span className="notes-count">{filteredNotes.length} note{filteredNotes.length === 1 ? '' : 's'}</span>
          </div>

          <div className="notes-list">
            {filteredNotes.length ? filteredNotes.map((note) => (
              <motion.article className={`note-card ${note.color}`} key={note.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                <div className="note-card-top">
                  <div className="note-chip-row">
                    <span className="note-category">{note.category}</span>
                    {note.pinned ? <span className="note-pin-pill">Pinned</span> : null}
                  </div>
                  <div className="note-action-row">
                    <button className="icon-btn" type="button" onClick={() => toggleFavorite(note.id)} aria-label="Favorite note">{note.favorite ? '★' : '☆'}</button>
                    <button className="icon-btn" type="button" onClick={() => togglePin(note.id)} aria-label="Pin note">{note.pinned ? '📌' : '📍'}</button>
                    <button className="icon-btn" type="button" onClick={() => startEdit(note)} aria-label="Edit note">✎</button>
                    <button className="icon-btn" type="button" onClick={() => handleDelete(note.id)} aria-label="Delete note">🗑</button>
                  </div>
                </div>

                <h4>{note.title}</h4>
                <p>{note.content}</p>

                <div className="note-footer">
                  <span>Created {formatDate(note.createdAt)}</span>
                  <span>Edited {formatDate(note.lastEdited)}</span>
                </div>
              </motion.article>
            )) : <div className="status-card">No notes match the current search.</div>}
          </div>
        </motion.div>
      </div>
    </GlassCard>
  )
}

function formatDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return 'Recently updated'
  }

  return date.toLocaleString('en', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

function DailyFocusPage() {
  const [mode, setMode] = useState('focus')
  const [timeLeft, setTimeLeft] = useState(25 * 60)
  const [isRunning, setIsRunning] = useState(false)
  const [sessionsCompleted, setSessionsCompleted] = useState(0)
  const [todayMinutes, setTodayMinutes] = useState(0)
  const [streak, setStreak] = useState(0)
  const [history, setHistory] = useState([])
  const [status, setStatus] = useState('Ready to focus')

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined
    }

    const storedState = window.localStorage.getItem('lifepilot-focus-state')
    if (storedState) {
      try {
        const parsed = JSON.parse(storedState)
        setSessionsCompleted(parsed.sessionsCompleted || 0)
        setTodayMinutes(parsed.todayMinutes || 0)
        setStreak(parsed.streak || 0)
        setHistory(parsed.history || [])
      } catch {
        // Ignore malformed saved state.
      }
    }

    return undefined
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined
    }

    window.localStorage.setItem('lifepilot-focus-state', JSON.stringify({ sessionsCompleted, todayMinutes, streak, history }))
    return undefined
  }, [sessionsCompleted, todayMinutes, streak, history])

  useEffect(() => {
    if (!isRunning) {
      return undefined
    }

    const timer = window.setInterval(() => {
      setTimeLeft((current) => {
        if (current <= 1) {
          window.clearInterval(timer)
          setIsRunning(false)
          setStatus('Session completed. Nice work!')

          const minutes = mode === 'focus' ? 25 : 50
          const completedAt = new Date().toISOString()
          const nextHistory = [{ duration: minutes, completedAt }, ...history].slice(0, 8)
          const nextSessions = sessionsCompleted + 1
          const nextTodayMinutes = todayMinutes + minutes
          const nextStreak = streak + 1

          setHistory(nextHistory)
          setSessionsCompleted(nextSessions)
          setTodayMinutes(nextTodayMinutes)
          setStreak(nextStreak)

          if (typeof window !== 'undefined' && window.AudioContext) {
            try {
              const audioContext = new window.AudioContext()
              const oscillator = audioContext.createOscillator()
              const gainNode = audioContext.createGain()
              oscillator.type = 'sine'
              oscillator.frequency.value = 880
              gainNode.gain.value = 0.08
              oscillator.connect(gainNode)
              gainNode.connect(audioContext.destination)
              oscillator.start()
              oscillator.stop(audioContext.currentTime + 0.25)
            } catch {
              // Ignore audio playback issues.
            }
          }

          return mode === 'focus' ? 25 * 60 : 50 * 60
        }

        return current - 1
      })
    }, 1000)

    return () => window.clearInterval(timer)
  }, [isRunning, mode, history, sessionsCompleted, streak, todayMinutes])

  const startTimer = () => {
    if (timeLeft <= 0) {
      setTimeLeft(mode === 'focus' ? 25 * 60 : 50 * 60)
    }

    setStatus('Focus session in progress')
    setIsRunning(true)
  }

  const pauseTimer = () => {
    setIsRunning(false)
    setStatus('Paused')
  }

  const resumeTimer = () => {
    setStatus('Focus session in progress')
    setIsRunning(true)
  }

  const resetTimer = () => {
    setIsRunning(false)
    setTimeLeft(mode === 'focus' ? 25 * 60 : 50 * 60)
    setStatus('Timer reset')
  }

  const pickDuration = (duration, label) => {
    setMode(label)
    setTimeLeft(duration)
    setIsRunning(false)
    setStatus(`${label === 'focus' ? '25-minute' : '50-minute'} session ready`)
  }

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`
  }

  return (
    <GlassCard>
      <PageHeader title="Daily Focus" subtitle="Protect deep work with calm Pomodoro sessions and steady streaks." badge="Focus" />

      <div className="focus-shell">
        <motion.div className="focus-timer-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
          <div className="focus-mode-switcher">
            <button className={`mode-pill ${mode === 'focus' ? 'active' : ''}`} type="button" onClick={() => pickDuration(25 * 60, 'focus')}>25 min</button>
            <button className={`mode-pill ${mode === 'long' ? 'active' : ''}`} type="button" onClick={() => pickDuration(50 * 60, 'long')}>50 min</button>
          </div>

          <div className="focus-timer-display">
            <p className="eyebrow">Remaining time</p>
            <h1>{formatTime(timeLeft)}</h1>
            <p>{status}</p>
          </div>

          <div className="focus-controls">
            <button className="btn btn-primary" type="button" onClick={startTimer} disabled={isRunning}>Start</button>
            <button className="btn btn-secondary" type="button" onClick={pauseTimer} disabled={!isRunning}>Pause</button>
            <button className="btn btn-secondary" type="button" onClick={resumeTimer} disabled={isRunning}>Resume</button>
            <button className="btn btn-secondary" type="button" onClick={resetTimer}>Reset</button>
          </div>
        </motion.div>

        <div className="focus-stats-stack">
          <motion.div className="focus-stat-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: 0.05 }}>
            <p className="eyebrow">Completed sessions</p>
            <h3>{sessionsCompleted}</h3>
          </motion.div>
          <motion.div className="focus-stat-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: 0.08 }}>
            <p className="eyebrow">Today&apos;s focus time</p>
            <h3>{todayMinutes} min</h3>
          </motion.div>
          <motion.div className="focus-stat-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: 0.1 }}>
            <p className="eyebrow">Daily streak</p>
            <h3>{streak} day{streak === 1 ? '' : 's'}</h3>
          </motion.div>

          <motion.div className="focus-history-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: 0.12 }}>
            <p className="eyebrow">Recent sessions</p>
            <ul>
              {history.length ? history.map((entry, index) => (
                <li key={`${entry.completedAt}-${index}`}>
                  <span>{entry.duration} min</span>
                  <small>{new Date(entry.completedAt).toLocaleTimeString('en', { hour: 'numeric', minute: '2-digit' })}</small>
                </li>
              )) : <li>No sessions yet.</li>}
            </ul>
          </motion.div>
        </div>
      </div>
    </GlassCard>
  )
}

function NotificationsPage() {
  const [tasks, setTasks] = useState(() => {
    if (typeof window === 'undefined') {
      return []
    }

    const storedTasks = window.localStorage.getItem('lifepilot-tasks')
    if (storedTasks) {
      try {
        return JSON.parse(storedTasks)
      } catch {
        return []
      }
    }

    return []
  })
  const [notifications, setNotifications] = useState(() => {
    if (typeof window === 'undefined') {
      return []
    }

    const storedNotifications = window.localStorage.getItem('lifepilot-notifications')
    if (storedNotifications) {
      try {
        return JSON.parse(storedNotifications)
      } catch {
        return []
      }
    }

    return []
  })

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined
    }

    const storedTasks = window.localStorage.getItem('lifepilot-tasks')
    if (storedTasks) {
      try {
        setTasks(JSON.parse(storedTasks))
      } catch {
        setTasks([])
      }
    }

    const syncNotifications = () => {
      if (typeof window === 'undefined') {
        return
      }

      const storedTasksValue = window.localStorage.getItem('lifepilot-tasks')
      const storedNotificationsValue = window.localStorage.getItem('lifepilot-notifications')

      if (storedTasksValue) {
        try {
          setTasks(JSON.parse(storedTasksValue))
        } catch {
          setTasks([])
        }
      }

      if (storedNotificationsValue) {
        try {
          setNotifications(JSON.parse(storedNotificationsValue))
        } catch {
          setNotifications([])
        }
      }
    }

    syncNotifications()
    window.addEventListener('lifepilot-tasks-updated', syncNotifications)
    window.addEventListener('storage', syncNotifications)
    window.addEventListener('focus', syncNotifications)

    return () => {
      window.removeEventListener('lifepilot-tasks-updated', syncNotifications)
      window.removeEventListener('storage', syncNotifications)
      window.removeEventListener('focus', syncNotifications)
    }
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined
    }

    window.localStorage.setItem('lifepilot-notifications', JSON.stringify(notifications))
    return undefined
  }, [notifications])

  useEffect(() => {
    if (!tasks.length) {
      setNotifications([])
      return
    }

    const today = new Date()
    const todayKey = today.toISOString().slice(0, 10)
    const nextNotifications = []

    tasks.forEach((task) => {
      if (task.completed) {
        nextNotifications.push({
          id: `${task.id}-completed`,
          title: `Completed: ${task.title}`,
          message: task.category ? `${task.category} task wrapped up.` : 'Task completed.',
          category: 'Completed',
          read: false,
          createdAt: new Date().toISOString(),
        })
        return
      }

      if (!task.deadline) {
        return
      }

      const deadlineDate = new Date(task.deadline)
      const deadlineKey = deadlineDate.toISOString().slice(0, 10)
      const isToday = deadlineKey === todayKey
      const isOverdue = deadlineDate < today && !task.completed

      if (isOverdue) {
        nextNotifications.push({
          id: `${task.id}-overdue`,
          title: `Overdue: ${task.title}`,
          message: `Due ${task.deadline}.`,
          category: 'Overdue',
          read: false,
          createdAt: new Date().toISOString(),
        })
      } else if (isToday) {
        nextNotifications.push({
          id: `${task.id}-today`,
          title: `Today: ${task.title}`,
          message: `Due today • ${task.priority}`,
          category: 'Today',
          read: false,
          createdAt: new Date().toISOString(),
        })
      } else if (deadlineDate > today) {
        nextNotifications.push({
          id: `${task.id}-upcoming`,
          title: `Upcoming: ${task.title}`,
          message: `Due ${task.deadline} • ${task.priority}`,
          category: 'Upcoming',
          read: false,
          createdAt: new Date().toISOString(),
        })
      }
    })

    const merged = [...notifications, ...nextNotifications].filter((item, index, arr) => arr.findIndex((candidate) => candidate.id === item.id) === index)
    setNotifications(merged)
  }, [tasks])

  const unreadCount = notifications.filter((item) => !item.read).length

  const markAsRead = (id) => {
    setNotifications((current) => current.map((item) => (item.id === id ? { ...item, read: true } : item)))
  }

  const deleteNotification = (id) => {
    setNotifications((current) => current.filter((item) => item.id !== id))
  }

  const groupedNotifications = notifications.reduce((accumulator, item) => {
    if (!accumulator[item.category]) {
      accumulator[item.category] = []
    }
    accumulator[item.category].push(item)
    return accumulator
  }, {})

  return (
    <GlassCard>
      <PageHeader title="Notifications" subtitle="Stay ahead of deadlines, focus blocks, and completed work with smart signals." badge="Alerts" />

      <div className="notifications-shell">
        <div className="notifications-header">
          <div>
            <p className="eyebrow">Signal center</p>
            <h3>{unreadCount} unread</h3>
          </div>
          <span className="notifications-badge">{notifications.length} total</span>
        </div>

        <div className="notifications-grid">
          {Object.entries(groupedNotifications).map(([category, items]) => (
            <motion.section className="notification-group-card" key={category} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <div className="notification-group-header">
                <h4>{category}</h4>
                <span>{items.length}</span>
              </div>
              <div className="notification-list">
                {items.map((item) => (
                  <article className={`notification-item ${item.read ? 'read' : 'unread'}`} key={item.id}>
                    <div>
                      <strong>{item.title}</strong>
                      <p>{item.message}</p>
                      <small>{new Date(item.createdAt).toLocaleString('en', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</small>
                    </div>
                    <div className="notification-actions">
                      {!item.read ? <button className="ghost-btn" type="button" onClick={() => markAsRead(item.id)}>Mark read</button> : null}
                      <button className="ghost-btn" type="button" onClick={() => deleteNotification(item.id)}>Delete</button>
                    </div>
                  </article>
                ))}
              </div>
            </motion.section>
          ))}
        </div>
      </div>
    </GlassCard>
  )
}

function ProfilePage({ user }) {
  const [profile, setProfile] = useState(() => {
    if (typeof window === 'undefined') {
      return {
        photo: '',
        name: user.name,
        email: user.email,
        college: 'Stanford University',
        role: 'Product Lead',
        bio: 'Building calm, high-impact systems for ambitious teams.',
        productivityScore: 92,
        tasksCompleted: 24,
        streak: 7,
        focusHours: 18,
        badges: ['Deep Work', 'Deadline Ninja', 'Focus Keeper'],
      }
    }

    const storedProfile = window.localStorage.getItem('lifepilot-profile')
    if (storedProfile) {
      try {
        return JSON.parse(storedProfile)
      } catch {
        return {
          photo: '',
          name: user.name,
          email: user.email,
          college: 'Stanford University',
          role: 'Product Lead',
          bio: 'Building calm, high-impact systems for ambitious teams.',
          productivityScore: 92,
          tasksCompleted: 24,
          streak: 7,
          focusHours: 18,
          badges: ['Deep Work', 'Deadline Ninja', 'Focus Keeper'],
        }
      }
    }

    return {
      photo: '',
      name: user.name,
      email: user.email,
      college: 'Stanford University',
      role: 'Product Lead',
      bio: 'Building calm, high-impact systems for ambitious teams.',
      productivityScore: 92,
      tasksCompleted: 24,
      streak: 7,
      focusHours: 18,
      badges: ['Deep Work', 'Deadline Ninja', 'Focus Keeper'],
    }
  })

  const [profileFeedback, setProfileFeedback] = useState('')

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }

    window.localStorage.setItem('lifepilot-profile', JSON.stringify(profile))
  }, [profile])

  useEffect(() => {
    if (!profileFeedback) {
      return undefined
    }

    const timer = window.setTimeout(() => setProfileFeedback(''), 1400)
    return () => window.clearTimeout(timer)
  }, [profileFeedback])

  const updateField = (field, value) => {
    setProfile((current) => ({ ...current, [field]: value }))
    setProfileFeedback('Changes saved')
  }

  return (
    <GlassCard>
      <PageHeader title="Profile" subtitle="A polished professional profile for your work identity and momentum." badge="Identity" />

      <div className="profile-shell">
        <motion.div className="profile-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
          <div className="profile-hero">
            <label className="profile-photo-upload" htmlFor="profile-photo">
              {profile.photo ? <img src={profile.photo} alt="Profile" /> : <span>{(profile.name || 'A').split(' ').map((part) => part[0]).join('').slice(0, 2)}</span>}
            </label>
            <input id="profile-photo" type="file" accept="image/*" onChange={(event) => {
              const file = event.target.files?.[0]
              if (!file) {
                return
              }

              const reader = new FileReader()
              reader.onloadend = () => {
                updateField('photo', reader.result)
              }
              reader.readAsDataURL(file)
            }} />
            <div>
              <h3>{profile.name}</h3>
              <p>{profile.role} • {profile.college}</p>
            </div>
          </div>

          <div className="profile-form-grid">
            <p className="settings-feedback">Changes are saved automatically.</p>
            {profileFeedback ? <p className="settings-feedback">{profileFeedback}</p> : null}
            <label>
              Name
              <input value={profile.name} onChange={(event) => updateField('name', event.target.value)} />
            </label>
            <label>
              Email
              <input value={profile.email} onChange={(event) => updateField('email', event.target.value)} />
            </label>
            <label>
              College
              <input value={profile.college} onChange={(event) => updateField('college', event.target.value)} />
            </label>
            <label>
              Role
              <input value={profile.role} onChange={(event) => updateField('role', event.target.value)} />
            </label>
            <label className="profile-bio-field">
              Bio
              <textarea value={profile.bio} onChange={(event) => updateField('bio', event.target.value)} rows="4" />
            </label>
          </div>
        </motion.div>

        <motion.div className="profile-side-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: 0.05 }}>
          <div className="profile-stat-grid">
            <div className="profile-stat-pill">
              <span>Productivity score</span>
              <strong>{profile.productivityScore}</strong>
            </div>
            <div className="profile-stat-pill">
              <span>Tasks completed</span>
              <strong>{profile.tasksCompleted}</strong>
            </div>
            <div className="profile-stat-pill">
              <span>Current streak</span>
              <strong>{profile.streak}d</strong>
            </div>
            <div className="profile-stat-pill">
              <span>Focus hours</span>
              <strong>{profile.focusHours}h</strong>
            </div>
          </div>

          <div className="profile-badges-card">
            <h4>Achievement badges</h4>
            <div className="profile-badge-list">
              {profile.badges.map((badge) => (
                <span key={badge}>{badge}</span>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </GlassCard>
  )
}

function SettingsPage() {
  const defaultSettings = {
    theme: 'dark',
    accentColor: '#6a7cff',
    notifications: true,
    sound: true,
    autoSave: true,
  }

  const [settings, setSettings] = useState(() => {
    if (typeof window === 'undefined') {
      return defaultSettings
    }

    const storedSettings = window.localStorage.getItem('lifepilot-settings')
    if (!storedSettings) {
      return defaultSettings
    }

    try {
      return { ...defaultSettings, ...JSON.parse(storedSettings) }
    } catch {
      return defaultSettings
    }
  })
  const [geminiStatus, setGeminiStatus] = useState(() => getGeminiConnectionStatus())
  const [feedback, setFeedback] = useState('')

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined
    }

    window.localStorage.setItem('lifepilot-settings', JSON.stringify(settings))
    document.documentElement.dataset.theme = settings.theme
    document.body?.setAttribute('data-theme', settings.theme)
    document.documentElement.style.setProperty('--accent-color', settings.accentColor)
    window.dispatchEvent(new Event('lifepilot-theme-updated'))
    return undefined
  }, [settings])

  useEffect(() => {
    setGeminiStatus(getGeminiConnectionStatus())
  }, [])

  useEffect(() => {
    if (!feedback) {
      return undefined
    }

    const timer = window.setTimeout(() => setFeedback(''), 1400)
    return () => window.clearTimeout(timer)
  }, [feedback])

  const updateSetting = (field, value) => {
    setSettings((current) => ({ ...current, [field]: value }))
    setFeedback('Settings saved successfully')
  }

  const toggleSetting = (field) => {
    updateSetting(field, !settings[field])
  }

  const handleExport = () => {
    if (typeof window === 'undefined') {
      return
    }

    const exportData = {
      version: 1,
      exportedAt: new Date().toISOString(),
      data: {
        'lifepilot-settings': window.localStorage.getItem('lifepilot-settings') || JSON.stringify(settings),
        'lifepilot-profile': window.localStorage.getItem('lifepilot-profile') || null,
        'lifepilot-tasks': window.localStorage.getItem('lifepilot-tasks') || null,
        'lifepilot-calendar-events': window.localStorage.getItem('lifepilot-calendar-events') || null,
        'lifepilot-notes': window.localStorage.getItem('lifepilot-notes') || null,
        'lifepilot-focus-state': window.localStorage.getItem('lifepilot-focus-state') || null,
        'lifepilot-notifications': window.localStorage.getItem('lifepilot-notifications') || null,
      },
    }

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
    const url = window.URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'lifepilot-export.json'
    anchor.click()
    window.URL.revokeObjectURL(url)
    setFeedback('Your data export is ready to download.')
  }

  const handleImport = (event) => {
    const file = event.target.files?.[0]
    if (!file) {
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result)
        if (!parsed?.data || typeof parsed.data !== 'object') {
          throw new Error('Invalid import payload')
        }

        Object.entries(parsed.data).forEach(([storageKey, value]) => {
          if (value === null || value === undefined) {
            window.localStorage.removeItem(storageKey)
            return
          }

          const normalizedValue = typeof value === 'string' ? value : JSON.stringify(value)
          window.localStorage.setItem(storageKey, normalizedValue)
        })

        const importedSettings = parsed.data['lifepilot-settings']
        if (importedSettings) {
          try {
            setSettings({ ...defaultSettings, ...JSON.parse(importedSettings) })
          } catch {
            setSettings(defaultSettings)
          }
        }

        window.dispatchEvent(new Event('storage'))
        window.dispatchEvent(new Event('lifepilot-tasks-updated'))
        window.dispatchEvent(new Event('focus'))
        setFeedback('Import complete. Your saved data has been restored.')
      } catch {
        setFeedback('Import failed. Please choose a valid LifePilot JSON export.')
      }
    }
    reader.readAsText(file)
    event.target.value = ''
  }

  const handleReset = () => {
    if (typeof window === 'undefined') {
      return
    }

    const confirmed = window.confirm('Reset all LifePilot data? This cannot be undone.')
    if (!confirmed) {
      return
    }

    const storageKeys = ['lifepilot-settings', 'lifepilot-profile', 'lifepilot-tasks', 'lifepilot-calendar-events', 'lifepilot-notes', 'lifepilot-focus-state', 'lifepilot-notifications']
    storageKeys.forEach((key) => window.localStorage.removeItem(key))
    setSettings(defaultSettings)
    window.dispatchEvent(new Event('storage'))
    window.dispatchEvent(new Event('lifepilot-tasks-updated'))
    window.dispatchEvent(new Event('focus'))
    setFeedback('All app data has been cleared.')
  }

  return (
    <GlassCard>
      <PageHeader title="Settings" subtitle="Shape your workspace, workflow, and AI integration with calm precision." badge="Preferences" />

      <div className="settings-shell" style={{ '--accent-color': settings.accentColor }}>
        <div className="settings-grid">
          <motion.section className="settings-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
            <div className="settings-card-header">
              <div>
                <p className="eyebrow">Experience</p>
                <h3>Workspace controls</h3>
              </div>
              <span className="status-pill connected">Live</span>
            </div>

            <div className="settings-row">
              <div>
                <strong>Theme</strong>
                <p>Switch between dark and light environments.</p>
              </div>
              <div className="settings-switch-row">
                <button type="button" className={`toggle-pill ${settings.theme === 'dark' ? 'active' : ''}`} onClick={() => updateSetting('theme', 'dark')}>Dark</button>
                <button type="button" className={`toggle-pill ${settings.theme === 'light' ? 'active' : ''}`} onClick={() => updateSetting('theme', 'light')}>Light</button>
              </div>
            </div>

            <div className="settings-row">
              <div>
                <strong>Accent color</strong>
                <p>Personalize the premium shell with your signature color.</p>
              </div>
              <div className="accent-swatches">
                {['#6a7cff', '#8b5cf6', '#22c55e', '#f59e0b', '#ec4899'].map((color) => (
                  <button
                    key={color}
                    type="button"
                    className={`accent-swatch ${settings.accentColor === color ? 'active' : ''}`}
                    style={{ backgroundColor: color }}
                    onClick={() => updateSetting('accentColor', color)}
                    aria-label={`Accent ${color}`}
                  />
                ))}
              </div>
            </div>

            <div className="settings-row">
              <div>
                <strong>Notifications</strong>
                <p>Receive smart alerts for deadlines and completed work.</p>
              </div>
              <button type="button" className={`settings-toggle ${settings.notifications ? 'on' : 'off'}`} onClick={() => toggleSetting('notifications')}>
                <span />
              </button>
            </div>

            <div className="settings-row">
              <div>
                <strong>Sound</strong>
                <p>Enable completion and focus-session sounds.</p>
              </div>
              <button type="button" className={`settings-toggle ${settings.sound ? 'on' : 'off'}`} onClick={() => toggleSetting('sound')}>
                <span />
              </button>
            </div>

            <div className="settings-row">
              <div>
                <strong>Auto-save</strong>
                <p>Persist every change instantly while you work.</p>
              </div>
              <button type="button" className={`settings-toggle ${settings.autoSave ? 'on' : 'off'}`} onClick={() => toggleSetting('autoSave')}>
                <span />
              </button>
            </div>
          </motion.section>

          <motion.section className="settings-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2, delay: 0.04 }}>
            <div className="settings-card-header">
              <div>
                <p className="eyebrow">AI connection</p>
                <h3>System status</h3>
              </div>
              <span className={`status-pill ${geminiStatus.connected ? 'connected' : 'disconnected'}`}>{geminiStatus.connected ? 'Connected' : 'Offline'}</span>
            </div>

            <div className="settings-status-block">
              <strong>{geminiStatus.message}</strong>
              <p>Model: {geminiStatus.model}</p>
            </div>

            <div className="settings-actions">
              <button type="button" className="btn btn-secondary" onClick={handleExport}>Export data</button>
              <label className="btn btn-primary import-btn">
                Import data
                <input type="file" accept="application/json" onChange={handleImport} />
              </label>
              <button type="button" className="btn btn-secondary danger" onClick={handleReset}>Reset all</button>
            </div>

            {feedback ? <p className="settings-feedback">{feedback}</p> : null}
          </motion.section>
        </div>
      </div>
    </GlassCard>
  )
}

export default App
