/**
 * Central Zustand store — single source of truth.
 * Why Zustand: lightweight, no boilerplate, works perfectly with React 18.
 * Data persisted to localStorage so state survives page refresh.
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const TRAINER_PASSWORD = 'shanta@2024'; // Change via trainer settings

const generateId = () => `id_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

const useStore = create(
  persist(
    (set, get) => ({
      // ── Auth ──────────────────────────────────────────────────────
      trainerUnlocked: false,
      trainerPassword: TRAINER_PASSWORD,
      unlockTrainer: (pwd) => {
        if (pwd === get().trainerPassword) {
          set({ trainerUnlocked: true });
          return true;
        }
        return false;
      },
      lockTrainer: () => set({ trainerUnlocked: false }),
      changePassword: (newPwd) => set({ trainerPassword: newPwd }),

      // ── Courses ───────────────────────────────────────────────────
      courses: [],

      addCourse: (data) => {
        const course = { id: generateId(), ...data, createdAt: new Date().toISOString(), tests: [] };
        set((s) => ({ courses: [...s.courses, course] }));
        return course.id;
      },
      updateCourse: (id, data) =>
        set((s) => ({ courses: s.courses.map((c) => (c.id === id ? { ...c, ...data } : c)) })),
      deleteCourse: (id) =>
        set((s) => ({ courses: s.courses.filter((c) => c.id !== id) })),

      // ── Learning Tests ────────────────────────────────────────────
      addTest: (courseId, testData) => {
        const test = {
          id: generateId(),
          ...testData,
          status: 'draft',       // draft | published | paused
          timeLimit: null,       // minutes, null = no limit
          questions: [],
          createdAt: new Date().toISOString(),
        };
        set((s) => ({
          courses: s.courses.map((c) =>
            c.id === courseId ? { ...c, tests: [...c.tests, test] } : c
          ),
        }));
        return test.id;
      },
      updateTest: (courseId, testId, data) =>
        set((s) => ({
          courses: s.courses.map((c) =>
            c.id === courseId
              ? { ...c, tests: c.tests.map((t) => (t.id === testId ? { ...t, ...data } : t)) }
              : c
          ),
        })),
      deleteTest: (courseId, testId) =>
        set((s) => ({
          courses: s.courses.map((c) =>
            c.id === courseId ? { ...c, tests: c.tests.filter((t) => t.id !== testId) } : c
          ),
        })),
      publishTest: (courseId, testId) => {
        get().updateTest(courseId, testId, { status: 'published', publishedAt: new Date().toISOString() });
      },
      pauseTest: (courseId, testId) => {
        get().updateTest(courseId, testId, { status: 'paused' });
      },

      // ── Questions ─────────────────────────────────────────────────
      addQuestion: (courseId, testId, question) => {
        const q = { id: generateId(), ...question };
        set((s) => ({
          courses: s.courses.map((c) =>
            c.id === courseId
              ? {
                  ...c,
                  tests: c.tests.map((t) =>
                    t.id === testId ? { ...t, questions: [...t.questions, q] } : t
                  ),
                }
              : c
          ),
        }));
      },
      updateQuestion: (courseId, testId, qId, data) =>
        set((s) => ({
          courses: s.courses.map((c) =>
            c.id === courseId
              ? {
                  ...c,
                  tests: c.tests.map((t) =>
                    t.id === testId
                      ? { ...t, questions: t.questions.map((q) => (q.id === qId ? { ...q, ...data } : q)) }
                      : t
                  ),
                }
              : c
          ),
        })),
      deleteQuestion: (courseId, testId, qId) =>
        set((s) => ({
          courses: s.courses.map((c) =>
            c.id === courseId
              ? {
                  ...c,
                  tests: c.tests.map((t) =>
                    t.id === testId
                      ? { ...t, questions: t.questions.filter((q) => q.id !== qId) }
                      : t
                  ),
                }
              : c
          ),
        })),

      // ── Submissions ───────────────────────────────────────────────
      submissions: [],

      addSubmission: (sub) => {
        const record = {
          id: generateId(),
          ...sub,
          submittedAt: new Date().toISOString(),
        };
        set((s) => ({ submissions: [...s.submissions, record] }));
        return record;
      },

      // ── Getters (derived) ─────────────────────────────────────────
      getPublishedCourses: () =>
        get().courses.map((c) => ({
          ...c,
          tests: c.tests.filter((t) => t.status === 'published'),
        })).filter((c) => c.tests.length > 0),

      getTest: (courseId, testId) => {
        const course = get().courses.find((c) => c.id === courseId);
        return course?.tests.find((t) => t.id === testId) || null;
      },

      getSubmissionsForTest: (testId) =>
        get().submissions.filter((s) => s.testId === testId),

      getSubmissionsForCourse: (courseId) =>
        get().submissions.filter((s) => s.courseId === courseId),

      getDailyLeaderboard: (testId) => {
        const today = new Date().toDateString();
        return get()
          .submissions.filter(
            (s) => s.testId === testId && new Date(s.submittedAt).toDateString() === today
          )
          .sort((a, b) => b.score - a.score)
          .map((s, i) => ({ ...s, rank: i + 1 }));
      },
    }),
    {
      name: 'shanta-quiz-arena-v1',
      // Only persist what's needed; don't persist transient UI state
      partialize: (s) => ({
        courses: s.courses,
        submissions: s.submissions,
        trainerPassword: s.trainerPassword,
      }),
    }
  )
);

export default useStore;
