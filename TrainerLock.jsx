import { useState } from 'react';
import { Lock, Eye, EyeOff, Shield } from 'lucide-react';
import useStore from '../../store/useStore';
import { Button, Input } from '../shared/UI';

export default function TrainerLock({ onUnlock }) {
  const [pwd, setPwd] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);
  const { unlockTrainer } = useStore();

  const handleSubmit = () => {
    const ok = unlockTrainer(pwd);
    if (ok) {
      onUnlock();
    } else {
      setError('Incorrect password. Please try again.');
      setShake(true);
      setTimeout(() => setShake(false), 500);
      setPwd('');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-900 via-navy-800 to-navy-900 flex items-center justify-center p-4">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-10"
        style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px' }}
      />

      <div className={clsx(
        'bg-white/10 backdrop-blur-xl rounded-3xl p-8 w-full max-w-sm border border-white/20 shadow-2xl',
        shake && 'animate-bounce'
      )}>
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-brand-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-brand-500/40 animate-pulse-ring">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h1 className="font-display text-2xl font-bold text-white mb-1">Trainer Panel</h1>
          <p className="text-sm font-body text-white/60">Enter your password to access control panel</p>
        </div>

        <div className="space-y-4">
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <input
              type={show ? 'text' : 'password'}
              value={pwd}
              onChange={(e) => { setPwd(e.target.value); setError(''); }}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              placeholder="Enter password"
              className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 pl-10 pr-10 text-white placeholder-white/40 text-sm font-body outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-400/30 transition-all"
            />
            <button
              type="button"
              onClick={() => setShow(!show)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors"
            >
              {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {error && (
            <p className="text-xs text-red-300 font-body bg-red-500/10 px-3 py-2 rounded-lg">{error}</p>
          )}

          <Button onClick={handleSubmit} className="w-full" size="lg">
            Unlock Panel
          </Button>
        </div>

        <p className="text-center text-xs text-white/30 font-body mt-6">
          Shanta Life Quiz Arena — Trainer Control
        </p>
      </div>
    </div>
  );
}

// Need clsx imported
import { clsx } from 'clsx';
