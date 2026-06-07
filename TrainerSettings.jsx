import { useState } from 'react';
import { KeyRound, CheckCircle } from 'lucide-react';
import useStore from '../../store/useStore';
import { Button, Input, Card } from '../shared/UI';

export default function TrainerSettings() {
  const { changePassword } = useStore();
  const [current, setCurrent] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const { trainerPassword } = useStore();

  const handle = () => {
    setError(''); setSuccess(false);
    if (current !== trainerPassword) { setError('Current password is incorrect.'); return; }
    if (newPwd.length < 6) { setError('New password must be at least 6 characters.'); return; }
    if (newPwd !== confirm) { setError('Passwords do not match.'); return; }
    changePassword(newPwd);
    setCurrent(''); setNewPwd(''); setConfirm('');
    setSuccess(true);
  };

  return (
    <div className="max-w-md space-y-6 animate-fade-in">
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center">
            <KeyRound className="w-5 h-5 text-brand-600" />
          </div>
          <div>
            <h3 className="font-display font-bold text-navy-900">Change Password</h3>
            <p className="text-xs text-navy-400">Update your trainer panel password</p>
          </div>
        </div>
        <div className="space-y-4">
          <Input label="Current Password" type="password" value={current} onChange={(e) => setCurrent(e.target.value)} placeholder="••••••••" />
          <Input label="New Password" type="password" value={newPwd} onChange={(e) => setNewPwd(e.target.value)} placeholder="Min 6 characters" />
          <Input label="Confirm New Password" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Repeat new password" />
          {error && <p className="text-sm text-red-500 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
          {success && (
            <div className="flex items-center gap-2 text-emerald-700 bg-emerald-50 px-3 py-2 rounded-lg text-sm">
              <CheckCircle className="w-4 h-4" /> Password updated successfully!
            </div>
          )}
          <Button className="w-full" onClick={handle}>Update Password</Button>
        </div>
      </Card>
    </div>
  );
}
