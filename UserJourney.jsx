/**
 * UserJourney manages the complete exam flow as a multi-step wizard:
 * Step 1: Course selection
 * Step 2: Test selection  
 * Step 3: Welcome & congratulations screen
 * Step 4: Examinee profile form
 * Step 5: Quiz questions (with optional countdown timer)
 * Step 6: Results + Leaderboard
 *
 * Architecture: local useState machine — simple, predictable, no router needed.
 */
import { useState, useEffect, useRef, useCallback } from 'react';
import {
  ArrowLeft, ChevronRight, Trophy, Clock, CheckCircle, Circle,
  User, Home, Star, Medal, Award, BookOpen, Zap, AlertTriangle
} from 'lucide-react';
import useStore from '../../store/useStore';
import { Button, EmptyState, Badge, Card } from '../shared/UI';
import { calcScore, calcMaxPoints, formatTime } from '../../utils/helpers';
import { clsx } from 'clsx';

const STEPS = { COURSES: 1, TESTS: 2, WELCOME: 3, PROFILE: 4, QUIZ: 5, RESULTS: 6 };

export default function UserJourney({ onBack }) {
  const [step, setStep] = useState(STEPS.COURSES);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedTest, setSelectedTest] = useState(null);
  const [profile, setProfile] = useState({ employeeName: '', employeeId: '', contact: '', supervisor: '', district: '' });
  const [answers, setAnswers] = useState({});
  const [submission, setSubmission] = useState(null);

  const { getPublishedCourses, addSubmission, getDailyLeaderboard } = useStore();
  const publishedCourses = getPublishedCourses();

  const handleCourseSelect = (course) => { setSelectedCourse(course); setStep(STEPS.TESTS); };
  const handleTestSelect = (test) => { setSelectedTest(test); setStep(STEPS.WELCOME); };
  const handleStartTest = () => setStep(STEPS.PROFILE);

  const handleProfileNext = (e) => {
    e.preventDefault();
    if (!profile.employeeName.trim()) return;
    setStep(STEPS.QUIZ);
  };

  const handleSubmit = useCallback((finalAnswers) => {
    const score = calcScore(selectedTest.questions, finalAnswers);
    const maxScore = calcMaxPoints(selectedTest.questions);
    const percentage = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
    const record = addSubmission({
      ...profile,
      courseId: selectedCourse.id,
      courseName: selectedCourse.title,
      testId: selectedTest.id,
      testTitle: selectedTest.title,
      score, maxScore, percentage,
      answers: finalAnswers,
    });
    setSubmission({ ...record, score, maxScore, percentage });
    setStep(STEPS.RESULTS);
  }, [selectedTest, selectedCourse, profile, addSubmission]);

  const goHome = () => {
    setStep(STEPS.COURSES);
    setSelectedCourse(null); setSelectedTest(null);
    setProfile({ employeeName: '', employeeId: '', contact: '', supervisor: '', district: '' });
    setAnswers({}); setSubmission(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-50 to-navy-100 font-body">
      {/* Top bar */}
      <div className="bg-navy-900 text-white px-4 py-3 flex items-center gap-3 sticky top-0 z-10">
        <button onClick={step === STEPS.COURSES ? onBack : () => setStep(Math.max(1, step - 1))}
          className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="flex-1">
          <p className="text-xs text-white/50 font-body">Shanta Quiz Arena</p>
          <p className="text-sm font-semibold">
            {step === STEPS.COURSES && 'Select Course'}
            {step === STEPS.TESTS && selectedCourse?.title}
            {step === STEPS.WELCOME && selectedTest?.title}
            {step === STEPS.PROFILE && 'Your Information'}
            {step === STEPS.QUIZ && selectedTest?.title}
            {step === STEPS.RESULTS && 'Your Results'}
          </p>
        </div>
        {step !== STEPS.RESULTS && (
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((s) => (
              <div key={s} className={clsx('h-1.5 rounded-full transition-all', s <= step ? 'bg-brand-500 w-6' : 'bg-white/20 w-3')} />
            ))}
          </div>
        )}
      </div>

      <div className="max-w-lg mx-auto px-4 py-6">
        {/* Step 1: Course list */}
        {step === STEPS.COURSES && (
          <div className="animate-slide-up space-y-4">
            <div className="text-center py-6">
              <h1 className="font-display text-2xl font-bold text-navy-900">Test of Understanding</h1>
              <p className="text-sm text-navy-500 mt-2">Select a course to begin your assessment</p>
            </div>
            {publishedCourses.length === 0 ? (
              <EmptyState icon={BookOpen} title="No tests available" description="No published learning tests are available at this time. Please check back later." />
            ) : (
              publishedCourses.map((course) => (
                <button key={course.id} onClick={() => handleCourseSelect(course)} className="w-full text-left">
                  <div className="bg-white rounded-2xl border-2 border-navy-100 hover:border-brand-300 hover:shadow-lg hover:shadow-brand-100 transition-all duration-200 p-5 group">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-brand-50 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-brand-100 transition-colors">
                        <BookOpen className="w-6 h-6 text-brand-500" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-display font-bold text-navy-900">{course.title}</h3>
                        <p className="text-xs text-navy-400 mt-0.5">{course.tests.length} learning test(s) available</p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-navy-300 group-hover:text-brand-500 transition-colors" />
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        )}

        {/* Step 2: Test list */}
        {step === STEPS.TESTS && selectedCourse && (
          <div className="animate-slide-up space-y-4">
            <div className="text-center py-6">
              <h1 className="font-display text-xl font-bold text-navy-900">{selectedCourse.title}</h1>
              <p className="text-sm text-navy-500 mt-1">Choose a learning test to start</p>
            </div>
            {selectedCourse.tests.map((test) => (
              <button key={test.id} onClick={() => handleTestSelect(test)} className="w-full text-left">
                <div className="bg-white rounded-2xl border-2 border-navy-100 hover:border-brand-300 hover:shadow-lg transition-all duration-200 p-5 group">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-navy-50 rounded-xl flex items-center justify-center shrink-0">
                      <Zap className="w-6 h-6 text-navy-500" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-display font-bold text-navy-900">{test.title}</h3>
                      <div className="flex items-center gap-2 mt-0.5">
                        <p className="text-xs text-navy-400">{test.questions.length} questions</p>
                        {test.timeLimit && (
                          <span className="flex items-center gap-1 text-xs text-amber-600">
                            <Clock className="w-3 h-3" /> {test.timeLimit} min limit
                          </span>
                        )}
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-navy-300 group-hover:text-brand-500 transition-colors" />
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Step 3: Welcome screen */}
        {step === STEPS.WELCOME && selectedTest && (
          <div className="animate-bounce-in text-center py-8 space-y-6">
            <div className="w-24 h-24 bg-gradient-to-br from-brand-400 to-brand-600 rounded-3xl flex items-center justify-center mx-auto shadow-xl shadow-brand-500/30">
              <Trophy className="w-12 h-12 text-white" />
            </div>
            <div>
              <p className="text-brand-500 font-semibold text-sm tracking-wide uppercase mb-2">Welcome & Congratulations!</p>
              <h1 className="font-display text-2xl font-bold text-navy-900 mb-3">
                On completing your training!
              </h1>
              <div className="bg-navy-50 rounded-2xl p-4 text-left">
                <p className="text-sm text-navy-600 leading-relaxed">
                  You're about to take the <strong className="text-navy-900">{selectedTest.title}</strong> assessment — 
                  the <em>Test of Understanding</em> for this learning module.
                </p>
                <p className="text-sm text-navy-600 mt-2 leading-relaxed">
                  Best wishes! Answer all questions carefully and submit when ready.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-white rounded-xl p-3 border border-navy-100 text-center">
                <p className="text-2xl font-display font-bold text-navy-900">{selectedTest.questions.length}</p>
                <p className="text-xs text-navy-400 mt-0.5">Questions</p>
              </div>
              <div className="bg-white rounded-xl p-3 border border-navy-100 text-center">
                <p className="text-2xl font-display font-bold text-brand-500">{calcMaxPoints(selectedTest.questions)}</p>
                <p className="text-xs text-navy-400 mt-0.5">Total Points</p>
              </div>
              <div className="bg-white rounded-xl p-3 border border-navy-100 text-center">
                <p className="text-2xl font-display font-bold text-navy-900">{selectedTest.timeLimit || '∞'}</p>
                <p className="text-xs text-navy-400 mt-0.5">{selectedTest.timeLimit ? 'Minutes' : 'No Limit'}</p>
              </div>
            </div>
            <Button size="xl" className="w-full" onClick={handleStartTest}>
              Start Test <ChevronRight className="w-5 h-5" />
            </Button>
          </div>
        )}

        {/* Step 4: Profile form */}
        {step === STEPS.PROFILE && (
          <form onSubmit={handleProfileNext} className="animate-slide-up space-y-4">
            <div className="text-center py-4">
              <div className="w-14 h-14 bg-navy-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <User className="w-7 h-7 text-navy-600" />
              </div>
              <h1 className="font-display text-xl font-bold text-navy-900">Examinee Information</h1>
              <p className="text-sm text-navy-400 mt-1">Please fill in your details before starting</p>
            </div>
            {[
              { key: 'employeeName', label: 'Employee Name *', placeholder: 'Full name', required: true },
              { key: 'employeeId',   label: 'Employee ID',     placeholder: 'e.g. SL-0042' },
              { key: 'contact',      label: 'Contact Number',  placeholder: 'e.g. 01XXXXXXXXX' },
              { key: 'supervisor',   label: 'Supervisor Name', placeholder: 'Your direct supervisor' },
              { key: 'district',     label: 'Working District', placeholder: 'e.g. Dhaka, Chittagong' },
            ].map(({ key, label, placeholder, required }) => (
              <div key={key}>
                <label className="text-sm font-semibold text-navy-700 block mb-1.5">{label}</label>
                <input
                  required={required}
                  value={profile[key]}
                  onChange={(e) => setProfile((p) => ({ ...p, [key]: e.target.value }))}
                  placeholder={placeholder}
                  className="w-full rounded-xl border-2 border-navy-200 px-4 py-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 transition-all"
                />
              </div>
            ))}
            <Button type="submit" size="lg" className="w-full mt-4">
              Next — Start Quiz <ChevronRight className="w-5 h-5" />
            </Button>
          </form>
        )}

        {/* Step 5: Quiz */}
        {step === STEPS.QUIZ && selectedTest && (
          <QuizView test={selectedTest} onSubmit={handleSubmit} />
        )}

        {/* Step 6: Results */}
        {step === STEPS.RESULTS && submission && (
          <ResultsView
            submission={submission}
            test={selectedTest}
            answers={submission.answers || {}}
            leaderboard={getDailyLeaderboard(selectedTest.id)}
            onHome={goHome}
          />
        )}
      </div>
    </div>
  );
}

// ── Quiz View ─────────────────────────────────────────────────────────────────
function QuizView({ test, onSubmit }) {
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(test.timeLimit ? test.timeLimit * 60 : null);
  const [showConfirm, setShowConfirm] = useState(false);
  const timerRef = useRef();

  useEffect(() => {
    if (timeLeft === null) return;
    if (timeLeft <= 0) { onSubmit(answers); return; }
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { clearInterval(timerRef.current); onSubmit(answers); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, []); // eslint-disable-line

  const answered = Object.keys(answers).length;
  const total = test.questions.length;
  const pct = Math.round((answered / total) * 100);

  const handleSubmit = () => {
    clearInterval(timerRef.current);
    onSubmit(answers);
  };

  return (
    <div className="animate-fade-in space-y-5">
      {/* Progress + timer bar */}
      <div className="bg-white rounded-2xl border border-navy-100 p-4 sticky top-[56px] z-10 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-navy-500">{answered}/{total} answered</span>
          {timeLeft !== null && (
            <span className={clsx('flex items-center gap-1.5 text-sm font-mono font-bold px-3 py-1 rounded-full',
              timeLeft < 60 ? 'text-red-600 bg-red-50 animate-pulse' : 'text-navy-700 bg-navy-50'
            )}>
              <Clock className="w-3.5 h-3.5" /> {formatTime(timeLeft)}
            </span>
          )}
        </div>
        <div className="h-2 bg-navy-100 rounded-full overflow-hidden">
          <div className="h-full bg-brand-500 rounded-full transition-all duration-300" style={{ width: `${pct}%` }} />
        </div>
      </div>

      {/* Questions */}
      {test.questions.map((q, idx) => (
        <QuestionCard
          key={q.id}
          q={q}
          idx={idx}
          selected={answers[q.id]}
          onSelect={(val) => setAnswers((a) => ({ ...a, [q.id]: val }))}
        />
      ))}

      {/* Submit */}
      <div className="pb-8">
        {answered < total && (
          <div className="flex items-center gap-2 text-amber-600 text-sm bg-amber-50 px-4 py-2.5 rounded-xl mb-4">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            {total - answered} question(s) unanswered. You can still submit.
          </div>
        )}
        <Button size="xl" className="w-full" onClick={handleSubmit}>
          Submit Test <CheckCircle className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
}

// ── Individual question card ────────────────────────────────────────────────────
function QuestionCard({ q, idx, selected, onSelect }) {
  const isTF = q.type === 'truefalse';
  const opts = isTF ? ['True', 'False'] : q.options;
  const LABELS = ['A', 'B', 'C', 'D'];

  return (
    <div className={clsx(
      'bg-white rounded-2xl border-2 transition-all duration-200 overflow-hidden',
      selected !== undefined ? 'border-brand-200' : 'border-navy-100'
    )}>
      <div className="p-5">
        <div className="flex items-start gap-3 mb-4">
          <span className="w-8 h-8 rounded-lg bg-navy-900 text-white text-sm font-bold flex items-center justify-center shrink-0 font-mono mt-0.5">
            {idx + 1}
          </span>
          <div className="flex-1">
            <p className="font-semibold text-navy-900 leading-relaxed">{q.question}</p>
            <div className="flex items-center gap-2 mt-1.5">
              <Badge variant={isTF ? 'navy' : 'brand'}>{isTF ? 'True/False' : 'MCQ'}</Badge>
              <span className="text-xs text-navy-400">{q.points} pt{q.points !== 1 ? 's' : ''}</span>
            </div>
          </div>
        </div>

        <div className={clsx('grid gap-2.5', isTF ? 'grid-cols-2' : 'grid-cols-1')}>
          {opts.map((opt, i) => {
            const isSelected = selected === opt;
            return (
              <button
                key={i}
                onClick={() => onSelect(opt)}
                className={clsx(
                  'w-full flex items-center gap-3 p-3.5 rounded-xl border-2 text-left transition-all duration-150 active:scale-[0.98] group',
                  isSelected
                    ? 'border-brand-400 bg-brand-50 shadow-sm shadow-brand-100'
                    : 'border-navy-100 hover:border-navy-300 hover:bg-navy-50/60'
                )}
              >
                <span className={clsx(
                  'w-7 h-7 rounded-lg text-xs font-bold font-mono flex items-center justify-center shrink-0 transition-colors',
                  isSelected ? 'bg-brand-500 text-white' : 'bg-navy-100 text-navy-500 group-hover:bg-navy-200'
                )}>
                  {isTF ? (opt === 'True' ? 'T' : 'F') : LABELS[i]}
                </span>
                <span className={clsx('text-sm font-medium flex-1', isSelected ? 'text-brand-700' : 'text-navy-700')}>
                  {opt}
                </span>
                {isSelected
                  ? <CheckCircle className="w-4 h-4 text-brand-500 shrink-0" />
                  : <Circle className="w-4 h-4 text-navy-200 shrink-0 group-hover:text-navy-300" />
                }
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── Results + Leaderboard ──────────────────────────────────────────────────────
function ResultsView({ submission, test, answers, leaderboard, onHome }) {
  const { score, maxScore, percentage } = submission;
  const passed = percentage >= 50;
  const myRank = leaderboard.find((l) => l.id === submission.id)?.rank || '—';

  return (
    <div className="animate-bounce-in space-y-5 pb-10">
      {/* Score hero */}
      <div className={clsx(
        'rounded-3xl p-8 text-center text-white relative overflow-hidden',
        passed ? 'bg-gradient-to-br from-emerald-500 to-emerald-700' : 'bg-gradient-to-br from-amber-500 to-orange-600'
      )}>
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '20px 20px' }} />
        <div className="relative">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
            {passed ? <Trophy className="w-8 h-8" /> : <Star className="w-8 h-8" />}
          </div>
          <p className="text-sm opacity-80 font-semibold mb-1">{passed ? '🎉 Excellent Work!' : '📚 Keep Learning!'}</p>
          <div className="text-7xl font-display font-bold leading-none mb-1">{percentage}</div>
          <div className="text-2xl opacity-70 mb-3">%</div>
          <p className="text-sm opacity-80">{score} out of {maxScore} points · Rank #{myRank} today</p>
        </div>
      </div>

      {/* Answer review */}
      <div className="bg-white rounded-2xl border border-navy-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-navy-100">
          <h3 className="font-display font-bold text-navy-900">Answer Review</h3>
        </div>
        <div className="divide-y divide-navy-50">
          {test.questions.map((q, i) => {
            const userAns = answers[q.id];
            const correct = userAns === q.correctAnswer;
            return (
              <div key={q.id} className="px-5 py-3">
                <div className="flex items-start gap-3">
                  {correct
                    ? <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                    : <Circle className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
                  }
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-navy-700 font-medium leading-snug">{i + 1}. {q.question}</p>
                    <p className="text-xs mt-1">
                      <span className={correct ? 'text-emerald-600' : 'text-red-500'}>Your: {userAns || '—'}</span>
                      {!correct && <span className="text-emerald-600 ml-2">✓ {q.correctAnswer}</span>}
                    </p>
                  </div>
                  <span className={clsx('text-xs font-mono font-bold shrink-0', correct ? 'text-emerald-600' : 'text-red-400')}>
                    {correct ? `+${q.points}` : '0'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Daily Leaderboard */}
      {leaderboard.length > 0 && (
        <div className="bg-white rounded-2xl border border-navy-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-navy-100 flex items-center gap-2">
            <Medal className="w-4 h-4 text-brand-500" />
            <h3 className="font-display font-bold text-navy-900">Today's Leaderboard</h3>
          </div>
          <div className="divide-y divide-navy-50">
            {leaderboard.slice(0, 10).map((entry) => {
              const isMe = entry.id === submission.id;
              return (
                <div key={entry.id} className={clsx('px-5 py-3 flex items-center gap-3', isMe && 'bg-brand-50')}>
                  <span className={clsx(
                    'w-7 h-7 rounded-lg text-xs font-bold font-mono flex items-center justify-center shrink-0',
                    entry.rank === 1 ? 'bg-amber-400 text-white' :
                    entry.rank === 2 ? 'bg-slate-300 text-white' :
                    entry.rank === 3 ? 'bg-amber-600 text-white' :
                    'bg-navy-100 text-navy-600'
                  )}>
                    #{entry.rank}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className={clsx('text-sm font-semibold truncate', isMe ? 'text-brand-700' : 'text-navy-800')}>
                      {entry.employeeName} {isMe && '(You)'}
                    </p>
                    <p className="text-xs text-navy-400">{entry.district || 'N/A'}</p>
                  </div>
                  <span className={clsx('text-sm font-bold font-mono', isMe ? 'text-brand-600' : 'text-navy-700')}>
                    {entry.percentage}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <Button size="xl" className="w-full" variant="secondary" onClick={onHome}>
        <Home className="w-5 h-5" /> Return Home
      </Button>
    </div>
  );
}
