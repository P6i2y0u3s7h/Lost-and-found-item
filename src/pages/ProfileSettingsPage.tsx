import { Camera, CheckCircle2, KeyRound, PackageCheck, Shield } from 'lucide-react';
import { useState } from 'react';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { fileToDataUrl, formatDate } from '../lib/utils';

export function ProfileSettingsPage({ mode = 'profile' }: { mode?: 'profile' | 'settings' }) {
  const { user, updateUserProfile, confirmNewPassword } = useAuth();
  const { requests } = useAppData();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [department, setDepartment] = useState(user?.department || '');
  const [studentId, setStudentId] = useState(user?.studentId || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [prefs, setPrefs] = useState(
    user?.notificationPrefs || {
      matches: true,
      messages: true,
      recoveryUpdates: true,
      systemUpdates: true,
    }
  );
  const [savedToast, setSavedToast] = useState(false);

  // Password Change State
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState('');
  const [passwordErr, setPasswordErr] = useState('');

  const recoveryHistory = requests.filter(
    (r) =>
      (r.requesterId === user?.id || r.ownerId === user?.id) &&
      r.status === 'completed'
  );

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    const dataUrl = await fileToDataUrl(file, 400);
    setAvatarUrl(dataUrl);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateUserProfile(
      {
        fullName,
        department,
        studentId,
        phone,
        bio,
        avatarUrl,
        notificationPrefs: prefs,
      },
      avatarFile
    );
    setAvatarFile(null);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMsg('');
    setPasswordErr('');
    if (newPassword.length < 8) {
      setPasswordErr('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordErr('Passwords do not match.');
      return;
    }
    try {
      await confirmNewPassword(newPassword);
      setNewPassword('');
      setConfirmPassword('');
      setPasswordMsg('Password updated successfully.');
    } catch (err) {
      setPasswordErr(err instanceof Error ? err.message : 'Unable to update password.');
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
          {mode === 'profile' ? 'Student Profile' : 'Account Settings'}
        </h1>
        <p className="mt-1 text-sm text-[#64748B]">
          {mode === 'profile'
            ? 'Manage your verified campus identity, contact info, and recovery history.'
            : 'Configure notification alerts, security, and password preferences.'}
        </p>
      </div>

      <form onSubmit={handleSave} className="saas-card rounded-2xl p-6 sm:p-8 space-y-6">
        {mode === 'profile' ? (
          <>
            <div className="flex items-center gap-5">
              <img
                src={
                  avatarUrl ||
                  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'
                }
                alt={fullName}
                className="h-20 w-20 rounded-2xl object-cover border border-[#E2E8F0]"
              />
              <div>
                <label className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 cursor-pointer">
                  <Camera className="w-4 h-4 text-[#4F46E5]" />
                  Change Photo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                </label>
                <p className="mt-1.5 text-xs text-[#64748B]">
                  {user?.email} • Role: <strong className="capitalize">{user?.role}</strong>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A]">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus-ring"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A]">
                  Student ID
                </label>
                <input
                  type="text"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus-ring"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A]">
                  Department
                </label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus-ring"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A]">
                  Phone Number (Optional)
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus-ring"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A]">
                Bio
              </label>
              <textarea
                rows={2}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Brief campus bio or preferred pickup times..."
                className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] p-3 text-sm focus-ring"
              />
            </div>
          </>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
              <Shield className="w-4 h-4 text-[#4F46E5]" />
              Notification Preferences
            </div>
            {[
              { key: 'matches', label: 'AI Smart Match Alerts', desc: 'Notify when a lost/found report matches your item' },
              { key: 'messages', label: 'Real-Time Chat Messages', desc: 'Alert on new messages from campus students' },
              { key: 'recoveryUpdates', label: 'Recovery Request Updates', desc: 'Notify when claims are approved or need info' },
              { key: 'systemUpdates', label: 'Campus Desk Announcements', desc: 'Important campus lost & found updates' },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-center justify-between gap-4 rounded-xl border border-[#E2E8F0] p-4 cursor-pointer hover:bg-slate-50/70"
              >
                <div>
                  <p className="text-sm font-semibold text-[#0F172A]">
                    {item.label}
                  </p>
                  <p className="text-xs text-[#64748B]">{item.desc}</p>
                </div>
                <input
                  type="checkbox"
                  checked={prefs[item.key as keyof typeof prefs]}
                  onChange={(e) =>
                    setPrefs((p) => ({
                      ...p,
                      [item.key]: e.target.checked,
                    }))
                  }
                  className="h-5 w-5 rounded border-slate-300 text-[#4F46E5] focus:ring-indigo-500"
                />
              </label>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          {savedToast ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#10B981]">
              <CheckCircle2 className="w-4 h-4" />
              Changes saved!
            </span>
          ) : (
            <span />
          )}
          <button
            type="submit"
            className="rounded-xl bg-[#4F46E5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 cursor-pointer"
          >
            Save Changes
          </button>
        </div>
      </form>

      {mode === 'settings' && (
        <form onSubmit={handlePasswordChange} className="saas-card rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
            <KeyRound className="w-4 h-4 text-[#4F46E5]" />
            Change Password
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password (min. 8 chars)"
              className="rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus-ring"
            />
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              className="rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus-ring"
            />
          </div>
          {passwordErr && <p className="text-xs text-[#EF4444]">{passwordErr}</p>}
          {passwordMsg && <p className="text-xs text-[#10B981] font-semibold">{passwordMsg}</p>}
          <button
            type="submit"
            className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 cursor-pointer"
          >
            Update Password
          </button>
        </form>
      )}

      {mode === 'profile' && (
        <div className="saas-card rounded-2xl p-6">
          <h2 className="font-display text-base font-bold text-[#0F172A] flex items-center gap-2">
            <PackageCheck className="w-4 h-4 text-[#10B981]" />
            Recovery History ({recoveryHistory.length})
          </h2>
          {recoveryHistory.length === 0 ? (
            <p className="mt-2 text-xs text-[#64748B]">
              Completed item recoveries will appear here.
            </p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {recoveryHistory.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-[#F8FAFC] px-4 py-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-[#0F172A]">{r.itemTitle}</p>
                    <p className="text-[#64748B]">
                      {r.itemLocation} • Completed {formatDate(r.updatedAt)}
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-[#10B981]">
                    Recovered
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
