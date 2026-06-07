/**
 * Opening screen — the public-facing landing page.
 * Design: dark navy hero with animated brand elements, orange CTAs.
 * The small gear icon in the corner opens the trainer panel.
 */
import { useState } from 'react';
import { BookOpen, Award, ChevronRight, Settings, Zap } from 'lucide-react';
import { Button } from '../shared/UI';
import { clsx } from 'clsx';
import TrainerLock from '../trainer/TrainerLock';
import TrainerPanel from '../trainer/TrainerPanel';
import UserJourney from './UserJourney';

export default function OpeningScreen() {
  const [showUserJourney, setShowUserJourney] = useState(false);
  const [showTrainerLock, setShowTrainerLock] = useState(false);
  const [showTrainerPanel, setShowTrainerPanel] = useState(false);

  if (showTrainerPanel) return <TrainerPanel onLock={() => { setShowTrainerPanel(false); setShowTrainerLock(false); }} />;
  if (showTrainerLock) return <TrainerLock onUnlock={() => setShowTrainerPanel(true)} />;
  if (showUserJourney) return <UserJourney onBack={() => setShowUserJourney(false)} />;

  return (
    <div className="min-h-screen bg-navy-900 flex flex-col relative overflow-hidden font-body">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-brand-500/10 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full bg-navy-600/30 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full border border-white/5" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full border border-white/5" />
        {/* Dot grid */}
        <div className="absolute inset-0 opacity-5"
          style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '32px 32px' }} />
      </div>

      {/* Trainer icon (top right corner) */}
      <button
        onClick={() => setShowTrainerLock(true)}
        className="absolute top-5 right-5 w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all group z-10"
        aria-label="Open trainer panel"
      >
        <Settings className="w-5 h-5 text-white/40 group-hover:text-white transition-colors" />
      </button>

      {/* Main content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-16 text-center relative">
        {/* Logo / Brand */}
        <div className="mb-10 animate-slide-up">
          <div className="w-24 h-24 bg-gradient-to-br from-brand-400 to-brand-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-brand-500/40 animate-pulse-ring">
            <Award className="w-12 h-12 text-white" />
          </div>
          <p className="text-brand-400 text-xs font-semibold tracking-[0.3em] uppercase mb-2">Shanta Life Insurance</p>
          <h1 className="font-display text-5xl md:text-6xl font-bold text-white leading-tight">
            Quiz<br />
            <span className="text-brand-400">Arena</span>
          </h1>
          <p className="text-white/50 text-sm mt-4 max-w-xs mx-auto leading-relaxed">
            Knowledge is power. Test your understanding, earn points, and climb the leaderboard.
          </p>
        </div>

        {/* CTA Card */}
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 w-full max-w-sm shadow-2xl animate-slide-up" style={{ animationDelay: '0.15s' }}>
          <div className="flex items-center gap-3 mb-6 bg-white/10 rounded-2xl p-4">
            <div className="w-10 h-10 bg-brand-500 rounded-xl flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div className="text-left">
              <p className="text-white text-sm font-semibold">Ready to be tested?</p>
              <p className="text-white/50 text-xs">Discover your knowledge score</p>
            </div>
          </div>

          <button
            onClick={() => setShowUserJourney(true)}
            className="w-full bg-brand-500 hover:bg-brand-400 text-white font-semibold text-lg py-4 px-6 rounded-2xl flex items-center justify-between transition-all duration-200 hover:shadow-lg hover:shadow-brand-500/40 active:scale-95 group"
          >
            <span className="font-display">Test of Understanding</span>
            <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>

          <div className="flex items-center gap-4 mt-4">
            <div className="flex-1 h-px bg-white/10" />
            <p className="text-xs text-white/30">Knowledge Assessment</p>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          <div className="grid grid-cols-3 gap-3 mt-4">
            {[['MCQ', 'Multiple Choice'], ['T/F', 'True or False'], ['Live', 'Leaderboard']].map(([tag, desc]) => (
              <div key={tag} className="text-center bg-white/5 rounded-xl py-2.5">
                <p className="text-brand-400 font-mono font-bold text-sm">{tag}</p>
                <p className="text-white/30 text-[10px] mt-0.5">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="pb-6 text-center">
        <p className="text-white/20 text-xs font-body">© {new Date().getFullYear()} Shanta Life Insurance · Learning & Development</p>
      </div>
    </div>
  );
}
