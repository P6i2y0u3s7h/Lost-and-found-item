import { AlertCircle, CheckCircle2, Mail, RefreshCw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Logo } from '../components/Logo';
import { useAuth } from '../context/AuthContext';

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const { user, resendVerificationEmail } = useAuth();
  const initialEmail = searchParams.get('email') || user?.email || '';

  const [email, setEmail] = useState(initialEmail);
  const [resending, setResending] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const linkError = useMemo(() => {
    return (
      searchParams.get('error_description') ||
      searchParams.get('error') ||
      ''
    );
  }, [searchParams]);

  const handleResend = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg('');
    setErrorMsg('');
    setResending(true);
    try {
      await resendVerificationEmail();
      setStatusMsg(
        'Verification email sent! Please check your inbox and spam folder.'
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to resend verification email.'
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center bg-[#F8FAFC] px-4 py-12">
      <div className="mx-auto w-full max-w-[420px]">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>

        <div className="rounded-[14px] border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)] text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-[#4F46E5]">
            <Mail className="w-7 h-7" />
          </div>

          <h1 className="mt-5 font-display text-2xl font-bold text-[#0F172A]">
            {linkError ? 'Verification Link Issue' : 'Verify Your College Email'}
          </h1>

          {linkError ? (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-left text-xs text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                {decodeURIComponent(linkError)}. Request a fresh verification link
                below.
              </span>
            </div>
          ) : (
            <p className="mt-2 text-sm text-[#64748B] leading-relaxed">
              We sent a confirmation link to{' '}
              <strong className="text-[#0F172A]">
                {email || 'your college email'}
              </strong>
              . Click the link in your email to activate your FindIt student
              account.
            </p>
          )}

          <form onSubmit={handleResend} className="mt-6 space-y-3 text-left">
            <label className="block text-xs font-semibold text-[#0F172A]">
              College Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@university.edu"
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm focus-ring"
            />
            <button
              type="submit"
              disabled={resending}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#5145E5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#4338CA] disabled:opacity-60 cursor-pointer transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${resending ? 'animate-spin' : ''}`} />
              {resending ? 'Sending...' : 'Resend Verification Email'}
            </button>
          </form>

          {statusMsg && (
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {statusMsg}
            </div>
          )}

          {errorMsg && (
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {errorMsg}
            </div>
          )}

          <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-between text-xs">
            <Link to="/login" className="font-semibold text-[#4F46E5] hover:underline">
              Back to Login
            </Link>
            <Link to="/register" className="text-[#64748B] hover:text-[#0F172A]">
              Use another email
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
