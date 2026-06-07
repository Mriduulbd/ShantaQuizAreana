import { useState } from 'react';
import { Download, Filter, BarChart3, Users, Trophy, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import useStore from '../../store/useStore';
import { Button, Select, Card, StatsCard, Badge } from '../shared/UI';
import { exportToCSV, formatDate } from '../../utils/helpers';

const COLORS = ['#f97316', '#1e3a8a', '#10b981', '#f59e0b', '#6366f1'];

export default function ReportsPanel() {
  const { courses, submissions } = useStore();
  const [filterCourse, setFilterCourse] = useState('all');
  const [filterTest, setFilterTest] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // ── Filtered submissions ────────────────────────────────────────
  const filtered = submissions.filter((s) => {
    if (filterCourse !== 'all' && s.courseId !== filterCourse) return false;
    if (filterTest !== 'all' && s.testId !== filterTest) return false;
    if (dateFrom && new Date(s.submittedAt) < new Date(dateFrom)) return false;
    if (dateTo && new Date(s.submittedAt) > new Date(dateTo + 'T23:59:59')) return false;
    return true;
  });

  const selectedCourse = filterCourse !== 'all' ? courses.find((c) => c.id === filterCourse) : null;
  const testsForFilter = selectedCourse ? selectedCourse.tests : courses.flatMap((c) => c.tests);

  // ── Analytics ──────────────────────────────────────────────────
  const avgScore = filtered.length
    ? Math.round(filtered.reduce((s, r) => s + (r.percentage || 0), 0) / filtered.length)
    : 0;
  const passCount = filtered.filter((s) => (s.percentage || 0) >= 50).length;
  const passRate = filtered.length ? Math.round((passCount / filtered.length) * 100) : 0;

  // Score distribution for bar chart
  const bins = [
    { range: '0-20', count: 0 }, { range: '21-40', count: 0 },
    { range: '41-60', count: 0 }, { range: '61-80', count: 0 },
    { range: '81-100', count: 0 },
  ];
  filtered.forEach((s) => {
    const p = s.percentage || 0;
    if (p <= 20) bins[0].count++;
    else if (p <= 40) bins[1].count++;
    else if (p <= 60) bins[2].count++;
    else if (p <= 80) bins[3].count++;
    else bins[4].count++;
  });

  // Course-wise breakdown for pie
  const byCoursePie = courses.map((c, i) => ({
    name: c.title.length > 15 ? c.title.slice(0, 15) + '…' : c.title,
    value: filtered.filter((s) => s.courseId === c.id).length,
    color: COLORS[i % COLORS.length],
  })).filter((d) => d.value > 0);

  const handleExport = () => {
    const data = filtered.map((s) => ({
      EmployeeName: s.employeeName,
      EmployeeID: s.employeeId || '',
      Contact: s.contact || '',
      Supervisor: s.supervisor || '',
      District: s.district || '',
      Course: s.courseName,
      Test: s.testTitle,
      Score: s.score,
      MaxScore: s.maxScore,
      Percentage: s.percentage + '%',
      SubmittedAt: formatDate(s.submittedAt),
    }));
    exportToCSV(data, 'shanta_quiz_report');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Filters */}
      <Card className="p-5">
        <div className="flex items-center gap-2 mb-4">
          <Filter className="w-4 h-4 text-navy-500" />
          <h3 className="font-display font-bold text-navy-800 text-sm">Filters</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Select
            label="Course"
            value={filterCourse}
            onChange={(e) => { setFilterCourse(e.target.value); setFilterTest('all'); }}
          >
            <option value="all">All Courses</option>
            {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </Select>
          <Select
            label="Test"
            value={filterTest}
            onChange={(e) => setFilterTest(e.target.value)}
          >
            <option value="all">All Tests</option>
            {testsForFilter.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
          </Select>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-navy-800">From Date</label>
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)}
              className="rounded-xl border-2 border-navy-200 px-3 py-2.5 text-sm font-body outline-none focus:border-brand-400" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-navy-800">To Date</label>
            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)}
              className="rounded-xl border-2 border-navy-200 px-3 py-2.5 text-sm font-body outline-none focus:border-brand-400" />
          </div>
        </div>
        <div className="flex justify-between mt-4">
          <p className="text-sm text-navy-400">{filtered.length} record(s) found</p>
          <Button size="sm" variant="secondary" onClick={handleExport} disabled={filtered.length === 0}>
            <Download className="w-4 h-4" /> Export CSV
          </Button>
        </div>
      </Card>

      {/* Summary stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard label="Total Attempts"  value={filtered.length}    icon={Users}      color="navy" />
        <StatsCard label="Average Score"   value={`${avgScore}%`}     icon={TrendingUp}  color="brand" />
        <StatsCard label="Pass Rate"       value={`${passRate}%`}     icon={Trophy}      color="emerald" />
        <StatsCard label="Unique Employees" value={new Set(filtered.map((s) => s.employeeName)).size} icon={BarChart3} color="amber" />
      </div>

      {/* Charts row */}
      {filtered.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-5">
            <h3 className="font-display font-bold text-navy-800 mb-4">Score Distribution</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={bins} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f4ff" />
                <XAxis dataKey="range" tick={{ fontSize: 11, fontFamily: 'DM Sans' }} />
                <YAxis tick={{ fontSize: 11, fontFamily: 'DM Sans' }} />
                <Tooltip />
                <Bar dataKey="count" fill="#f97316" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
          {byCoursePie.length > 0 && (
            <Card className="p-5">
              <h3 className="font-display font-bold text-navy-800 mb-4">Attempts by Course</h3>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={byCoursePie} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                    {byCoursePie.map((e, i) => <Cell key={i} fill={e.color} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Card>
          )}
        </div>
      )}

      {/* Detail table */}
      <Card>
        <div className="px-6 py-4 border-b border-navy-100 flex items-center justify-between">
          <h3 className="font-display font-bold text-navy-800">Individual Results</h3>
        </div>
        {filtered.length === 0 ? (
          <p className="text-center text-navy-400 text-sm py-10">No data for selected filters</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm font-body">
              <thead className="bg-navy-50">
                <tr>
                  {['Employee', 'ID', 'Supervisor', 'District', 'Course', 'Test', 'Score', '%', 'Date'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-navy-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-50">
                {filtered.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt)).map((s) => (
                  <tr key={s.id} className="hover:bg-navy-50/50 transition-colors">
                    <td className="px-4 py-3 font-semibold text-navy-800 whitespace-nowrap">{s.employeeName}</td>
                    <td className="px-4 py-3 text-navy-500 whitespace-nowrap">{s.employeeId || '—'}</td>
                    <td className="px-4 py-3 text-navy-500 whitespace-nowrap">{s.supervisor || '—'}</td>
                    <td className="px-4 py-3 text-navy-500 whitespace-nowrap">{s.district || '—'}</td>
                    <td className="px-4 py-3 text-navy-600 whitespace-nowrap">{s.courseName}</td>
                    <td className="px-4 py-3 text-navy-600 whitespace-nowrap">{s.testTitle}</td>
                    <td className="px-4 py-3 font-mono text-navy-700">{s.score}/{s.maxScore}</td>
                    <td className="px-4 py-3">
                      <Badge variant={(s.percentage || 0) >= 70 ? 'success' : (s.percentage || 0) >= 50 ? 'warning' : 'danger'}>
                        {s.percentage}%
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-navy-400 whitespace-nowrap">{formatDate(s.submittedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
