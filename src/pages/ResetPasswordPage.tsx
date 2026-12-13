import { AlertCircle, CheckCircle2, Lock } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Logo } from '../components/Logo';
import { useAuth } from '../context/AuthContext';

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const oobCode = searchParams.get('oobCode');
  const { confirmNewPassword } = useAuth();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await confirmNewPassword(password, oobCode);
      setSuccess(true);
      setTimeout(() => navigate('/login'), 1600);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to update password. Please request a new reset link.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center bg-[#F8FAFC] px-4 py-12">
      <div className="mx-auto w-full max-w-[420px]">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>

        <div className="rounded-[14px] border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)]">
          <h1 className="font-display text-2xl font-bold text-[#0F172A]">
            Set New Password
          </h1>
          <p className="mt-1.5 text-sm text-[#64748B]">
            Choose a strong password for your FindIt campus account.
          </p>

          {success ? (
            <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
              <CheckCircle2 className="w-10 h-10 text-[#10B981] mx-auto" />
              <p className="mt-3 font-display font-semibold text-[#0F172A]">
                Password Updated Successfully
              </p>
              <p className="mt-1 text-xs text-[#64748B]">
                Redirecting you to login...
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#0F172A]">
                  New Password
                </label>
                <div className="mt-1 relative">
                  <Lock className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className="w-full rounded-xl border border-[#E2E8F0] pl-9 pr-3 py-2.5 text-sm focus-ring"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A]">
                  Confirm New Password
                </label>
                <div className="mt-1 relative">
                  <Lock className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
                    className="w-full rounded-xl border border-[#E2E8F0] pl-9 pr-3 py-2.5 text-sm focus-ring"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-[#5145E5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#4338CA] disabled:opacity-60 cursor-pointer transition-colors"
              >
                {submitting ? 'Updating Password...' : 'Update Password'}
              </button>
            </form>
          )}

          <p className="mt-5 text-center text-xs text-[#64748B]">
            <Link to="/login" className="font-semibold text-[#4F46E5] hover:underline">
              Return to Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
