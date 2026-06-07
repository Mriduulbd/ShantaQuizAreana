/**
 * QuestionBuilder — the core quiz creation UI.
 *
 * Design decisions:
 * - Each question is an expandable card. Collapsed = title only. Expanded = full form.
 * - Options are rendered as interactive labeled cards (A/B/C/D), not plain inputs.
 * - Correct answer toggle is visually prominent (green highlight).
 * - Points input is a small stepper.
 */
import { useState } from 'react';
import {
  Plus, Trash2, ChevronDown, ChevronUp, CheckCircle, Circle,
  Save, AlertCircle, GripVertical
} from 'lucide-react';
import useStore from '../../store/useStore';
import { Button, Input, Select, Badge } from '../shared/UI';
import { QUIZ_TYPES } from '../../utils/helpers';
import { clsx } from 'clsx';

const OPTION_LABELS = ['A', 'B', 'C', 'D'];

const emptyQuestion = () => ({
  type: 'mcq',
  question: '',
  options: ['', '', '', ''],
  correctAnswer: '',
  points: 1,
});

export default function QuestionBuilder({ course, test }) {
  const { addQuestion, updateQuestion, deleteQuestion } = useStore();
  const [expandedId, setExpandedId] = useState(null);
  const [newQ, setNewQ] = useState(emptyQuestion());
  const [showForm, setShowForm] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = (q) => {
    const e = {};
    if (!q.question.trim()) e.question = 'Question text is required';
    if (q.type === 'mcq') {
      const filled = q.options.filter((o) => o.trim());
      if (filled.length < 2) e.options = 'At least 2 options required';
      if (!q.correctAnswer) e.correct = 'Select the correct answer';
    } else {
      if (!q.correctAnswer) e.correct = 'Select the correct answer';
    }
    return e;
  };

  const handleAdd = () => {
    const e = validate(newQ);
    if (Object.keys(e).length) { setErrors(e); return; }
    const q = {
      ...newQ,
      options: newQ.type === 'truefalse' ? ['True', 'False'] : newQ.options.filter((o) => o.trim()),
    };
    addQuestion(course.id, test.id, q);
    setNewQ(emptyQuestion());
    setErrors({});
    setShowForm(false);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-lg font-bold text-navy-900">{test.title}</h2>
          <p className="text-xs text-navy-400">{test.questions.length} question(s) · {test.questions.reduce((s, q) => s + (q.points || 1), 0)} total points</p>
        </div>
        <Button onClick={() => setShowForm(true)} size="sm" disabled={showForm}>
          <Plus className="w-4 h-4" /> Add Question
        </Button>
      </div>

      {/* New question form */}
      {showForm && (
        <QuestionForm
          q={newQ}
          onChange={setNewQ}
          errors={errors}
          onSave={handleAdd}
          onCancel={() => { setShowForm(false); setErrors({}); setNewQ(emptyQuestion()); }}
          isNew
        />
      )}

      {/* Existing questions */}
      {test.questions.length === 0 && !showForm && (
        <div className="text-center py-12 bg-white rounded-2xl border border-navy-100">
          <AlertCircle className="w-10 h-10 text-navy-200 mx-auto mb-3" />
          <p className="font-display font-bold text-navy-600">No questions yet</p>
          <p className="text-sm text-navy-400 mt-1">Click "Add Question" to start building this test.</p>
        </div>
      )}

      {test.questions.map((q, idx) => (
        <QuestionCard
          key={q.id}
          q={q}
          idx={idx}
          expanded={expandedId === q.id}
          onToggle={() => setExpandedId(expandedId === q.id ? null : q.id)}
          onSave={(data) => { updateQuestion(course.id, test.id, q.id, data); setExpandedId(null); }}
          onDelete={() => deleteQuestion(course.id, test.id, q.id)}
        />
      ))}
    </div>
  );
}

// ── Single question card (collapsed + expanded) ────────────────────────────────
function QuestionCard({ q, idx, expanded, onToggle, onSave, onDelete }) {
  const [form, setForm] = useState({ ...q });
  const [errors, setErrors] = useState({});

  const handleSave = () => {
    const e = validateQ(form);
    if (Object.keys(e).length) { setErrors(e); return; }
    onSave({ ...form, options: form.type === 'truefalse' ? ['True', 'False'] : form.options.filter((o) => o.trim()) });
    setErrors({});
  };

  return (
    <div className={clsx(
      'bg-white rounded-2xl border-2 transition-all duration-200 overflow-hidden',
      expanded ? 'border-brand-300 shadow-lg shadow-brand-100' : 'border-navy-100 hover:border-navy-200'
    )}>
      {/* Collapsed header */}
      <button
        className="w-full flex items-center gap-4 p-4 text-left"
        onClick={onToggle}
      >
        <span className="w-8 h-8 rounded-lg bg-navy-900 text-white text-sm font-bold flex items-center justify-center shrink-0 font-mono">
          {idx + 1}
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-navy-800 truncate">{q.question || 'Untitled question'}</p>
          <div className="flex items-center gap-2 mt-0.5">
            <Badge variant={q.type === 'mcq' ? 'brand' : 'navy'}>{q.type === 'mcq' ? 'MCQ' : 'True/False'}</Badge>
            <span className="text-xs text-navy-400">{q.points} pt(s) · Ans: {q.correctAnswer || '—'}</span>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
          <Button size="sm" variant="ghost" onClick={onDelete}><Trash2 className="w-3.5 h-3.5 text-red-400" /></Button>
          {expanded ? <ChevronUp className="w-4 h-4 text-navy-400" /> : <ChevronDown className="w-4 h-4 text-navy-400" />}
        </div>
      </button>

      {/* Expanded form */}
      {expanded && (
        <div className="border-t border-navy-100 p-5">
          <QuestionForm
            q={form}
            onChange={setForm}
            errors={errors}
            onSave={handleSave}
            onCancel={onToggle}
          />
        </div>
      )}
    </div>
  );
}

// ── Reusable question form (used for new + edit) ───────────────────────────────
function QuestionForm({ q, onChange, errors, onSave, onCancel, isNew = false }) {
  const setField = (k, v) => onChange((p) => ({ ...p, [k]: v }));
  const setOption = (i, v) => {
    const opts = [...q.options];
    opts[i] = v;
    onChange((p) => ({ ...p, options: opts }));
  };

  const isTF = q.type === 'truefalse';
  const options = isTF ? ['True', 'False'] : q.options;

  return (
    <div className="space-y-5">
      {/* Type + Question text */}
      <div className="grid grid-cols-2 gap-4">
        <Select
          label="Question Type"
          value={q.type}
          onChange={(e) => {
            onChange((p) => ({ ...p, type: e.target.value, options: ['', '', '', ''], correctAnswer: '' }));
          }}
        >
          {QUIZ_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
        </Select>
        <Input
          label="Points"
          type="number"
          min="1"
          max="100"
          value={q.points}
          onChange={(e) => setField('points', parseInt(e.target.value) || 1)}
        />
      </div>

      <div>
        <label className="text-sm font-semibold text-navy-800 font-body block mb-1.5">Question *</label>
        <textarea
          rows={2}
          className="w-full rounded-xl border-2 border-navy-200 px-4 py-2.5 text-sm font-body text-navy-900 placeholder-navy-300 resize-none outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 transition-all"
          value={q.question}
          onChange={(e) => setField('question', e.target.value)}
          placeholder="Enter the question text..."
        />
        {errors.question && <p className="text-xs text-red-500 mt-1">{errors.question}</p>}
      </div>

      {/* Options */}
      <div>
        <label className="text-sm font-semibold text-navy-800 font-body block mb-2">
          {isTF ? 'Options (fixed for True/False)' : 'Answer Options *'}
        </label>
        <div className={clsx('grid gap-3', isTF ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2')}>
          {options.map((opt, i) => {
            const label = isTF ? opt : OPTION_LABELS[i];
            const isCorrect = q.correctAnswer === (isTF ? opt : opt);
            return (
              <OptionCard
                key={i}
                label={label}
                value={isTF ? opt : opt}
                isCorrect={isCorrect}
                disabled={isTF}
                onValueChange={(v) => !isTF && setOption(i, v)}
                onMarkCorrect={() => setField('correctAnswer', isTF ? opt : opt)}
              />
            );
          })}
        </div>
        {errors.options && <p className="text-xs text-red-500 mt-1">{errors.options}</p>}
        {errors.correct && <p className="text-xs text-red-500 mt-1">{errors.correct}</p>}
        {!isTF && (
          <p className="text-xs text-navy-400 mt-2">Click the circle on the right to mark the correct answer. Green = correct.</p>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-3 justify-end pt-2 border-t border-navy-100">
        <Button variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button onClick={onSave}>
          <Save className="w-4 h-4" /> {isNew ? 'Add Question' : 'Update Question'}
        </Button>
      </div>
    </div>
  );
}

// ── Option card ────────────────────────────────────────────────────────────────
function OptionCard({ label, value, isCorrect, disabled, onValueChange, onMarkCorrect }) {
  return (
    <div className={clsx(
      'relative flex items-center gap-3 rounded-xl border-2 p-3 transition-all duration-200 group',
      isCorrect
        ? 'border-emerald-400 bg-emerald-50 shadow-sm shadow-emerald-100'
        : 'border-navy-200 bg-white hover:border-navy-300'
    )}>
      {/* Label badge */}
      <span className={clsx(
        'w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold font-mono shrink-0 transition-colors',
        isCorrect ? 'bg-emerald-500 text-white' : 'bg-navy-100 text-navy-600'
      )}>
        {label}
      </span>

      {/* Input or static text */}
      {disabled ? (
        <span className={clsx('flex-1 text-sm font-body font-medium', isCorrect ? 'text-emerald-700' : 'text-navy-700')}>
          {value}
        </span>
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => onValueChange(e.target.value)}
          placeholder={`Option ${label}`}
          className="flex-1 bg-transparent text-sm font-body text-navy-800 placeholder-navy-300 outline-none"
        />
      )}

      {/* Correct toggle */}
      <button
        type="button"
        onClick={onMarkCorrect}
        className="shrink-0 transition-transform hover:scale-110"
        aria-label={isCorrect ? 'Correct answer' : 'Mark as correct'}
      >
        {isCorrect
          ? <CheckCircle className="w-5 h-5 text-emerald-500" />
          : <Circle className="w-5 h-5 text-navy-300 group-hover:text-navy-400" />
        }
      </button>
    </div>
  );
}

function validateQ(q) {
  const e = {};
  if (!q.question.trim()) e.question = 'Question text is required';
  if (q.type === 'mcq') {
    const filled = q.options.filter((o) => o.trim());
    if (filled.length < 2) e.options = 'At least 2 options required';
    if (!q.correctAnswer) e.correct = 'Select the correct answer';
  } else {
    if (!q.correctAnswer) e.correct = 'Select the correct answer';
  }
  return e;
}
