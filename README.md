# 🏆 Shanta Quiz Arena

A production-ready Learning Test Application for Shanta Life Insurance employees.

## ✨ Features

### For Trainers (Password Protected)
- **Dashboard** — overview stats, recent submissions, avg scores
- **Course & Test Management** — create courses (Course/Product/Task wise), add multiple learning tests per course
- **Question Builder** — MCQ and True/False questions with point assignment and correct answer marking
- **Publish / Pause** — publish tests for employees to see; pause to hide instantly
- **Upload Quiz** — upload questions from CSV file with live preview
- **Reports Panel** — filterable performance reports by course, test, date range; export CSV
- **Settings** — change trainer password

### For Employees (Public)
- Beautiful opening screen with **Test of Understanding** button
- Course → Test → Welcome → Profile → Quiz → Results flow
- **Countdown timer** (if set by trainer) with auto-submit on timeout
- **Answer review** after submission showing correct/wrong
- **Daily Leaderboard** — ranked by today's scores on same test
- Return to Home button

## 🚀 Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## 🔐 Trainer Access

Click the ⚙️ gear icon (top right corner of opening screen).

**Default password:** `shanta@2024`

Change it via Trainer Panel → Settings → Change Password.

## 📦 Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Or push to GitHub and connect repo in vercel.com
```

## 📋 CSV Upload Template

Download the template from Trainer Panel → Upload Quiz tab.

Columns: `type, question, optionA, optionB, optionC, optionD, correctAnswer, points`

- **type**: `MCQ` or `TrueFalse`
- **correctAnswer**: For MCQ = exact text of correct option; For TrueFalse = `True` or `False`

## 🏗️ Architecture

```
src/
├── App.jsx                   # Root — renders OpeningScreen
├── main.jsx                  # React entry
├── index.css                 # Tailwind + base styles
├── store/
│   └── useStore.js           # Zustand store (persisted to localStorage)
├── utils/
│   └── helpers.js            # Pure utility functions
└── components/
    ├── shared/
    │   └── UI.jsx            # Atomic: Button, Input, Modal, Badge, Card...
    ├── trainer/
    │   ├── TrainerLock.jsx   # Password gate
    │   ├── TrainerPanel.jsx  # Sidebar + Dashboard
    │   ├── CourseManager.jsx # Course/Test CRUD
    │   ├── QuestionBuilder.jsx # Question form + option cards
    │   ├── ReportsPanel.jsx  # Analytics + export
    │   ├── UploadQuiz.jsx    # CSV upload flow
    │   └── TrainerSettings.jsx
    └── user/
        ├── OpeningScreen.jsx # Landing hero
        └── UserJourney.jsx   # Full exam wizard
```

## 🎨 Design System

- **Font**: Playfair Display (headings) + DM Sans (body) + JetBrains Mono (labels)
- **Colors**: Navy (#1e3a8a) primary + Orange (#f97316) brand accent
- **Radius**: `rounded-xl` (12px) cards, `rounded-2xl` (16px) panels
- **State**: Zustand with localStorage persistence

## 📊 Data Storage

All data is stored in `localStorage` under the key `shanta-quiz-arena-v1`.
For production multi-user deployment, replace the Zustand store with API calls to a backend (Node.js + PostgreSQL recommended).

## 🔧 Tech Stack

| Layer | Choice | Reason |
|-------|--------|--------|
| UI | React 18 | Hooks, concurrent features |
| State | Zustand | Lightweight, no boilerplate |
| Styles | Tailwind CSS | Utility-first, no CSS files |
| Charts | Recharts | Composable, React-native |
| CSV parse | PapaParse | Fast, streaming capable |
| Build | Vite | Sub-second HMR |
| Deploy | Vercel | Zero-config, free tier |
