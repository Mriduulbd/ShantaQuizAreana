import { useState } from 'react';
import {
  LayoutDashboard, BookOpen, BarChart3, LogOut, Upload, Settings,
  ChevronRight, Plus, TrendingUp, Users, Trophy, Clock
} from 'lucide-react';
import useStore from '../../store/useStore';
import { StatsCard, Badge } from '../shared/UI';
import CourseManager from './CourseManager';
import ReportsPanel from './ReportsPanel';
import UploadQuiz from './UploadQuiz';
import TrainerSettings from './TrainerSettings';

const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'courses',   label: 'Courses & Tests', icon: BookOpen },
  { id: 'reports',   label: 'Reports', icon: BarChart3 },
  { id: 'upload',    label: 'Upload Quiz', icon: Upload },
  { id: 'settings',  label: 'Settings', icon: Settings },
];

export default function TrainerPanel({ onLock }) {
  const [active, setActive] = useState('dashboard');
  const { courses, submissions, lockTrainer } = useStore();

  const allTests = courses.flatMap((c) => c.tests);
  const published = allTests.filter((t) => t.status === 'published').length;
  const today = new Date().toDateString();
  const todaySubs = submissions.filter((s) => new Date(s.submittedAt).toDateString() === today);

  const handleLock = () => { lockTrainer(); onLock(); };

  return (
    <div className="flex h-screen bg-navy-50 overflow-hidden font-body">
      {/* Sidebar */}
      <aside className="w-64 bg-navy-900 flex flex-col shadow-2xl shrink-0">
        {/* Logo */}
        <div className="px-6 py-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-brand-500 rounded-xl flex items-center justify-center">
              <Trophy className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-display text-white font-bold text-sm leading-tight">Shanta Quiz</p>
              <p className="text-[10px] text-white/40 font-body uppercase tracking-widest">Arena</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActive(id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group ${
                active === id
                  ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/30'
                  : 'text-white/60 hover:text-white hover:bg-white/10'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="flex-1 text-left">{label}</span>
              {active === id && <ChevronRight className="w-3 h-3" />}
            </button>
          ))}
        </nav>

        {/* Lock */}
        <div className="px-3 pb-4">
          <button
            onClick={handleLock}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-all"
          >
            <LogOut className="w-4 h-4" />
            Lock Panel
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto">
        {/* Header */}
        <header className="bg-white border-b border-navy-100 px-8 py-4 flex items-center justify-between sticky top-0 z-10">
          <div>
            <h1 className="font-display text-xl font-bold text-navy-900">
              {NAV.find((n) => n.id === active)?.label}
            </h1>
            <p className="text-xs text-navy-400 font-body">
              {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}
            </p>
          </div>
          <Badge variant="brand">Trainer Mode</Badge>
        </header>

        <div className="p-8">
          {active === 'dashboard' && (
            <DashboardView
              courses={courses}
              allTests={allTests}
              published={published}
              submissions={submissions}
              todaySubs={todaySubs}
            />
          )}
          {active === 'courses'  && <CourseManager />}
          {active === 'reports'  && <ReportsPanel />}
          {active === 'upload'   && <UploadQuiz />}
          {active === 'settings' && <TrainerSettings />}
        </div>
      </main>
    </div>
  );
}

function DashboardView({ courses, allTests, published, submissions, todaySubs }) {
  const avgScore = submissions.length
    ? Math.round(submissions.reduce((s, r) => s + (r.percentage || 0), 0) / submissions.length)
    : 0;

  const recentSubs = [...submissions].sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt)).slice(0, 5);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard label="Total Courses"    value={courses.length}    icon={BookOpen}  color="navy" />
        <StatsCard label="Published Tests"  value={published}         icon={TrendingUp} color="brand" />
        <StatsCard label="Total Attempts"   value={submissions.length} icon={Users}     color="emerald" />
        <StatsCard label="Today's Attempts" value={todaySubs.length}  icon={Clock}     color="amber" />
      </div>

      {/* Avg score pill */}
      <div className="bg-gradient-to-r from-brand-500 to-brand-600 rounded-2xl p-6 text-white flex items-center justify-between">
        <div>
          <p className="text-sm font-body opacity-80">Overall Average Score</p>
          <p className="text-5xl font-display font-bold mt-1">{avgScore}<span className="text-2xl opacity-60">%</span></p>
        </div>
        <Trophy className="w-16 h-16 opacity-20" />
      </div>

      {/* Recent Submissions */}
      <div className="bg-white rounded-2xl border border-navy-100 shadow-sm">
        <div className="px-6 py-4 border-b border-navy-100">
          <h2 className="font-display text-base font-bold text-navy-900">Recent Submissions</h2>
        </div>
        {recentSubs.length === 0 ? (
          <p className="text-center text-navy-400 text-sm py-8 font-body">No submissions yet</p>
        ) : (
          <div className="divide-y divide-navy-50">
            {recentSubs.map((s) => (
              <div key={s.id} className="px-6 py-3 flex items-center justify-between hover:bg-navy-50/50 transition-colors">
                <div>
                  <p className="text-sm font-semibold text-navy-800">{s.employeeName}</p>
                  <p className="text-xs text-navy-400">{s.testTitle} · {s.courseName}</p>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-bold ${s.percentage >= 70 ? 'text-emerald-600' : s.percentage >= 50 ? 'text-amber-600' : 'text-red-500'}`}>
                    {s.percentage}%
                  </p>
                  <p className="text-xs text-navy-400">{s.score}/{s.maxScore} pts</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
