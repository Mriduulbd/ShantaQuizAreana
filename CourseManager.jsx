/**
 * CourseManager handles the full hierarchy:
 * Course → Learning Tests → Questions
 *
 * Architecture: single page with drill-down navigation (course → test → questions)
 * so state is simple and URL routing isn't needed for the trainer panel.
 */
import { useState } from 'react';
import {
  Plus, Edit2, Trash2, ChevronRight, Play, Pause, BookOpen,
  FileText, Clock, CheckCircle, Circle, AlertCircle, ArrowLeft, Save
} from 'lucide-react';
import useStore from '../../store/useStore';
import {
  Button, Input, Textarea, Select, Modal, Badge, Card, EmptyState, ConfirmDialog
} from '../shared/UI';
import { CATEGORY_OPTIONS, QUIZ_TYPES } from '../../utils/helpers';
import QuestionBuilder from './QuestionBuilder';

export default function CourseManager() {
  const { courses, addCourse, updateCourse, deleteCourse, addTest, updateTest, deleteTest, publishTest, pauseTest } = useStore();
  const [view, setView] = useState('courses'); // 'courses' | 'tests' | 'questions'
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedTest, setSelectedTest] = useState(null);
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [showTestModal, setShowTestModal] = useState(false);
  const [editCourse, setEditCourse] = useState(null);
  const [editTest, setEditTest] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  // ── Course form ────────────────────────────────────────────────
  const [courseForm, setCourseForm] = useState({ title: '', category: 'course', description: '' });

  const openCourseModal = (course = null) => {
    setEditCourse(course);
    setCourseForm(course ? { title: course.title, category: course.category, description: course.description || '' } : { title: '', category: 'course', description: '' });
    setShowCourseModal(true);
  };

  const saveCourse = () => {
    if (!courseForm.title.trim()) return;
    if (editCourse) updateCourse(editCourse.id, courseForm);
    else addCourse(courseForm);
    setShowCourseModal(false);
  };

  // ── Test form ──────────────────────────────────────────────────
  const [testForm, setTestForm] = useState({ title: '', timeLimit: '' });

  const openTestModal = (test = null) => {
    setEditTest(test);
    setTestForm(test ? { title: test.title, timeLimit: test.timeLimit || '' } : { title: '', timeLimit: '' });
    setShowTestModal(true);
  };

  const saveTest = () => {
    if (!testForm.title.trim()) return;
    const data = { title: testForm.title, timeLimit: testForm.timeLimit ? parseInt(testForm.timeLimit) : null };
    if (editTest) updateTest(selectedCourse.id, editTest.id, data);
    else addTest(selectedCourse.id, data);
    setShowTestModal(false);
  };

  // ── Navigation ─────────────────────────────────────────────────
  const goToCourse = (course) => { setSelectedCourse(course); setView('tests'); };
  const goToTest = (test) => { setSelectedTest(test); setView('questions'); };
  const goBack = () => {
    if (view === 'questions') { setView('tests'); setSelectedTest(null); }
    else { setView('courses'); setSelectedCourse(null); }
  };

  const statusVariant = (s) => ({ published: 'success', paused: 'warning', draft: 'default' }[s] || 'default');

  // Refresh selectedCourse from store when tests change
  const freshCourse = selectedCourse ? courses.find((c) => c.id === selectedCourse.id) : null;
  const freshTest   = freshCourse && selectedTest ? freshCourse.tests.find((t) => t.id === selectedTest.id) : null;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Breadcrumb */}
      {view !== 'courses' && (
        <div className="flex items-center gap-2 text-sm font-body text-navy-400">
          <button onClick={() => { setView('courses'); setSelectedCourse(null); setSelectedTest(null); }} className="hover:text-brand-500 transition-colors">Courses</button>
          {view !== 'courses' && <><ChevronRight className="w-3 h-3" /><button onClick={() => view === 'questions' && setView('tests')} className="hover:text-brand-500 transition-colors">{freshCourse?.title}</button></>}
          {view === 'questions' && <><ChevronRight className="w-3 h-3" /><span className="text-navy-700 font-semibold">{freshTest?.title}</span></>}
        </div>
      )}

      {/* ── COURSES VIEW ── */}
      {view === 'courses' && (
        <>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-navy-900">All Courses</h2>
            <Button onClick={() => openCourseModal()} size="sm">
              <Plus className="w-4 h-4" /> New Course
            </Button>
          </div>

          {courses.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="No courses yet"
              description="Create your first course to start building learning tests."
              action={<Button onClick={() => openCourseModal()}><Plus className="w-4 h-4" /> Create Course</Button>}
            />
          ) : (
            <div className="grid gap-4">
              {courses.map((course) => (
                <Card key={course.id} hover className="p-5 group" onClick={() => goToCourse(course)}>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-brand-50 flex items-center justify-center shrink-0">
                      <BookOpen className="w-6 h-6 text-brand-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <h3 className="font-display font-bold text-navy-900 truncate">{course.title}</h3>
                        <Badge variant="brand">{CATEGORY_OPTIONS.find((c) => c.value === course.category)?.label}</Badge>
                      </div>
                      <p className="text-xs text-navy-400 font-body">{course.tests.length} test(s) · {course.tests.filter((t) => t.status === 'published').length} published</p>
                    </div>
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                      <Button size="sm" variant="ghost" onClick={() => openCourseModal(course)}><Edit2 className="w-3.5 h-3.5" /></Button>
                      <Button size="sm" variant="ghost" onClick={() => setConfirmDelete({ type: 'course', id: course.id, title: course.title })}><Trash2 className="w-3.5 h-3.5 text-red-400" /></Button>
                    </div>
                    <ChevronRight className="w-4 h-4 text-navy-300 group-hover:text-brand-500 transition-colors shrink-0" />
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}

      {/* ── TESTS VIEW ── */}
      {view === 'tests' && freshCourse && (
        <>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-navy-900">Learning Tests</h2>
              <p className="text-xs text-navy-400">in {freshCourse.title}</p>
            </div>
            <Button onClick={() => openTestModal()} size="sm">
              <Plus className="w-4 h-4" /> New Test
            </Button>
          </div>

          {freshCourse.tests.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No tests yet"
              description="Add a learning test to this course."
              action={<Button onClick={() => openTestModal()}><Plus className="w-4 h-4" /> Create Test</Button>}
            />
          ) : (
            <div className="grid gap-4">
              {freshCourse.tests.map((test) => (
                <Card key={test.id} className="p-5">
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-xl bg-navy-50 flex items-center justify-center shrink-0 mt-0.5">
                      <FileText className="w-5 h-5 text-navy-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h3 className="font-display font-bold text-navy-900">{test.title}</h3>
                        <Badge variant={statusVariant(test.status)}>{test.status}</Badge>
                        {test.timeLimit && (
                          <span className="flex items-center gap-1 text-xs text-navy-400">
                            <Clock className="w-3 h-3" />{test.timeLimit} min
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-navy-400">{test.questions.length} question(s)</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
                      {/* Publish / Pause */}
                      {test.status === 'draft' && (
                        <Button size="sm" variant="success" onClick={() => publishTest(freshCourse.id, test.id)}>
                          <Play className="w-3.5 h-3.5" /> Publish
                        </Button>
                      )}
                      {test.status === 'published' && (
                        <Button size="sm" variant="warning" onClick={() => pauseTest(freshCourse.id, test.id)}>
                          <Pause className="w-3.5 h-3.5" /> Pause
                        </Button>
                      )}
                      {test.status === 'paused' && (
                        <Button size="sm" variant="success" onClick={() => publishTest(freshCourse.id, test.id)}>
                          <Play className="w-3.5 h-3.5" /> Re-publish
                        </Button>
                      )}
                      <Button size="sm" variant="secondary" onClick={() => goToTest(test)}>Questions</Button>
                      <Button size="sm" variant="ghost" onClick={() => openTestModal(test)}><Edit2 className="w-3.5 h-3.5" /></Button>
                      <Button size="sm" variant="ghost" onClick={() => setConfirmDelete({ type: 'test', id: test.id, title: test.title })}>
                        <Trash2 className="w-3.5 h-3.5 text-red-400" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}

      {/* ── QUESTIONS VIEW ── */}
      {view === 'questions' && freshCourse && freshTest && (
        <QuestionBuilder course={freshCourse} test={freshTest} />
      )}

      {/* ── MODALS ── */}
      <Modal open={showCourseModal} onClose={() => setShowCourseModal(false)} title={editCourse ? 'Edit Course' : 'Create Course'} maxW="max-w-lg">
        <div className="space-y-4">
          <Input label="Course Title *" value={courseForm.title} onChange={(e) => setCourseForm((p) => ({ ...p, title: e.target.value }))} placeholder="e.g. Life Insurance Fundamentals" />
          <Select label="Category" value={courseForm.category} onChange={(e) => setCourseForm((p) => ({ ...p, category: e.target.value }))}>
            {CATEGORY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </Select>
          <Textarea label="Description" value={courseForm.description} onChange={(e) => setCourseForm((p) => ({ ...p, description: e.target.value }))} placeholder="Brief description of this course..." />
          <div className="flex gap-3 justify-end pt-2">
            <Button variant="ghost" onClick={() => setShowCourseModal(false)}>Cancel</Button>
            <Button onClick={saveCourse}><Save className="w-4 h-4" /> {editCourse ? 'Update' : 'Create'} Course</Button>
          </div>
        </div>
      </Modal>

      <Modal open={showTestModal} onClose={() => setShowTestModal(false)} title={editTest ? 'Edit Learning Test' : 'New Learning Test'} maxW="max-w-lg">
        <div className="space-y-4">
          <Input label="Test Title *" value={testForm.title} onChange={(e) => setTestForm((p) => ({ ...p, title: e.target.value }))} placeholder="e.g. Unit 1: Introduction to Life Insurance" />
          <div>
            <Input
              label="Time Limit (minutes)"
              type="number"
              min="1"
              max="180"
              value={testForm.timeLimit}
              onChange={(e) => setTestForm((p) => ({ ...p, timeLimit: e.target.value }))}
              placeholder="Leave blank for no time limit"
            />
            <p className="text-xs text-navy-400 mt-1.5">If set, the timer starts when user begins the test and auto-submits on timeout.</p>
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <Button variant="ghost" onClick={() => setShowTestModal(false)}>Cancel</Button>
            <Button onClick={saveTest}><Save className="w-4 h-4" /> {editTest ? 'Update' : 'Create'} Test</Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => {
          if (confirmDelete.type === 'course') deleteCourse(confirmDelete.id);
          else deleteTest(selectedCourse.id, confirmDelete.id);
        }}
        title={`Delete ${confirmDelete?.type === 'course' ? 'Course' : 'Test'}`}
        message={`Are you sure you want to delete "${confirmDelete?.title}"? This action cannot be undone.`}
      />
    </div>
  );
}
