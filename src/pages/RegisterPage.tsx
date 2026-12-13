import {
  AlertCircle,
  Building2,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  IdCard,
  Loader2,
  Lock,
  Mail,
  Search,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Logo } from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { cn, fileToDataUrl } from '../lib/utils';

const DEPARTMENTS = [
  'Computer Science',
  'Design & Architecture',
  'Mechanical Engineering',
  'Electrical Engineering',
  'Business & Economics',
  'Natural Sciences',
  'Arts & Humanities',
];

const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED_AVATAR_TYPES = new Set(['image/jpeg', 'image/png']);

type FieldName =
  | 'fullName'
  | 'studentId'
  | 'email'
  | 'department'
  | 'password'
  | 'confirmPassword'
  | 'terms';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);

  // Profile picture state
  const [avatarUrl, setAvatarUrl] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarError, setAvatarError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Searchable department dropdown state
  const [deptOpen, setDeptOpen] = useState(false);
  const [deptSearch, setDeptSearch] = useState('');
  const [deptHighlightIdx, setDeptHighlightIdx] = useState(0);
  const deptContainerRef = useRef<HTMLDivElement | null>(null);
  const deptSearchInputRef = useRef<HTMLInputElement | null>(null);

  // Validation & submission state
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const filteredDepartments = useMemo(() => {
    const q = deptSearch.trim().toLowerCase();
    if (!q) return DEPARTMENTS;
    return DEPARTMENTS.filter((d) => d.toLowerCase().includes(q));
  }, [deptSearch]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        deptContainerRef.current &&
        !deptContainerRef.current.contains(e.target as Node)
      ) {
        setDeptOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (deptOpen) {
      setTimeout(() => deptSearchInputRef.current?.focus(), 20);
    }
  }, [deptOpen]);

  // Password requirements check
  const passwordChecks = useMemo(
    () => ({
      minLength: password.length >= 8,
      upper: /[A-Z]/.test(password),
      lower: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[^A-Za-z0-9]/.test(password),
    }),
    [password]
  );

  const passedPasswordRules = Object.values(passwordChecks).filter(Boolean).length;
  const passwordStrength: 'Weak' | 'Medium' | 'Strong' =
    passedPasswordRules >= 5 ? 'Strong' : passedPasswordRules >= 3 ? 'Medium' : 'Weak';

  // Field validation errors
  const fieldErrors = useMemo(() => {
    const errs: Partial<Record<FieldName, string>> = {};
    const trimmedName = fullName.trim();
    if (!trimmedName) {
      errs.fullName = 'Full name is required.';
    } else if (trimmedName.length < 2) {
      errs.fullName = 'Full name must be at least 2 characters.';
    }

    if (!studentId.trim()) {
      errs.studentId = 'Student ID is required.';
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      errs.email = 'College email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errs.email = 'Please enter a valid email address.';
    }

    if (!department.trim()) {
      errs.department = 'Please select your department.';
    }

    if (!password) {
      errs.password = 'Password is required.';
    } else if (passedPasswordRules < 5) {
      errs.password = 'Password must meet all requirements below.';
    }

    if (!confirmPassword) {
      errs.confirmPassword = 'Please confirm your password.';
    } else if (confirmPassword !== password) {
      errs.confirmPassword = 'Passwords do not match.';
    }

    if (!agreeTerms) {
      errs.terms = 'You must agree to the Terms & Conditions.';
    }

    return errs;
  }, [
    fullName,
    studentId,
    email,
    department,
    password,
    passedPasswordRules,
    confirmPassword,
    agreeTerms,
  ]);

  const markTouched = (field: FieldName) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const showFieldError = (field: FieldName) =>
    Boolean((touched[field] || submitAttempted) && fieldErrors[field]);

  const showFieldSuccess = (field: FieldName) =>
    Boolean(touched[field] && !fieldErrors[field]);

  const getInputClass = (field: FieldName, extra = '') =>
    cn(
      'w-full h-[42px] rounded-[8px] border bg-white pl-10 pr-3.5 text-[14px] text-[#111827] placeholder:text-[#64748B]/75 transition-colors focus:outline-none focus:ring-2',
      showFieldError(field)
        ? 'border-[#EF4444] focus:border-[#EF4444] focus:ring-red-500/15'
        : showFieldSuccess(field)
          ? 'border-[#10B981] focus:border-[#10B981] focus:ring-emerald-500/15'
          : 'border-[#E2E8F0] focus:border-[#5145E5] focus:ring-[#5145E5]/20',
      extra
    );

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarError('');

    if (!ALLOWED_AVATAR_TYPES.has(file.type)) {
      setAvatarError('Only JPG, JPEG, and PNG images are allowed.');
      e.target.value = '';
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setAvatarError('Profile picture must be 2 MB or smaller.');
      e.target.value = '';
      return;
    }

    try {
      const dataUrl = await fileToDataUrl(file, 400);
      setAvatarFile(file);
      setAvatarUrl(dataUrl);
    } catch {
      setAvatarError('Could not process the selected image.');
    }
  };

  const handleRemoveAvatar = () => {
    setAvatarFile(null);
    setAvatarUrl('');
    setAvatarError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDeptKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setDeptHighlightIdx((idx) =>
        Math.min(filteredDepartments.length - 1, idx + 1)
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setDeptHighlightIdx((idx) => Math.max(0, idx - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const chosen = filteredDepartments[deptHighlightIdx];
      if (chosen) {
        setDepartment(chosen);
        setDeptOpen(false);
        setDeptSearch('');
        markTouched('department');
      }
    } else if (e.key === 'Escape') {
      setDeptOpen(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;

    setSubmitAttempted(true);
    setFormError('');

    if (Object.keys(fieldErrors).length > 0 || avatarError) {
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    try {
      const res = await register({
        fullName: fullName.trim(),
        email: email.trim(),
        studentId: studentId.trim(),
        department,
        password,
        avatarFile,
        avatarUrl,
      });
      if (res.requiresEmailVerification) {
        navigate(`/verify-email?email=${encodeURIComponent(email.trim())}`);
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F8FAFC] py-4 sm:py-6 overflow-x-hidden">
      <div className="my-auto mx-auto w-[calc(100%-32px)] sm:w-full max-w-[600px]">
        <div className="h-auto rounded-[14px] border border-[#E2E8F0] bg-[#FFFFFF] p-5 sm:p-[24px] shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)]">
          {/* Header */}
          <div className="text-center">
            <div className="flex justify-center">
              <Logo size="md" />
            </div>
            <h1 className="mt-3 font-display text-[24px] leading-tight font-bold text-[#111827]">
              Create Your FindIt Account
            </h1>
            <p className="mt-1 text-[14px] text-[#64748B]">
              Register with your university email and student ID.
            </p>
          </div>

          {formError && (
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-3">
            {/* 1. Profile Picture Preview (~85px compact row) */}
            <div className="flex items-center gap-3.5 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Upload profile picture"
                className="relative h-16 w-16 shrink-0 rounded-full border-2 border-white bg-white shadow-sm overflow-hidden group cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#5145E5]"
              >
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="Profile preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center bg-slate-100 text-slate-400">
                    <User className="w-6 h-6" />
                  </div>
                )}
                <span className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/20 transition-colors" />
                <span className="absolute bottom-0 right-0 flex h-6 w-6 items-center justify-center rounded-full bg-[#5145E5] text-white shadow-sm border-2 border-white">
                  <Camera className="w-3 h-3" />
                </span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                onChange={handleAvatarUpload}
                className="hidden"
              />

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-[#111827]">
                      Profile Picture{' '}
                      <span className="font-normal text-[#64748B]">(Optional)</span>
                    </p>
                    <p className="text-[11px] text-[#64748B]">
                      JPG, JPEG, PNG • Max 2 MB
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-semibold text-[#111827] hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <Camera className="w-3 h-3 text-[#5145E5]" />
                      {avatarUrl ? 'Change' : 'Upload'}
                    </button>
                    {avatarUrl && (
                      <button
                        type="button"
                        onClick={handleRemoveAvatar}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2 py-1 text-xs font-semibold text-[#EF4444] hover:bg-red-100 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        Remove
                      </button>
                    )}
                  </div>
                </div>
                {avatarError && (
                  <p className="mt-1 text-xs font-medium text-[#EF4444]">
                    {avatarError}
                  </p>
                )}
              </div>
            </div>

            {/* 2. Full Name & Student ID */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="reg-name"
                  className="block text-xs font-semibold text-[#111827]"
                >
                  Full Name
                </label>
                <div className="mt-1.5 relative">
                  <User className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reg-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (!touched.fullName) markTouched('fullName');
                    }}
                    onBlur={() => markTouched('fullName')}
                    placeholder="Aarav Sharma"
                    className={getInputClass('fullName')}
                  />
                </div>
                {showFieldError('fullName') && (
                  <p className="mt-1 text-xs text-[#EF4444]">
                    {fieldErrors.fullName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reg-student-id"
                  className="block text-xs font-semibold text-[#111827]"
                >
                  Student ID
                </label>
                <div className="mt-1.5 relative">
                  <IdCard className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reg-student-id"
                    type="text"
                    required
                    value={studentId}
                    onChange={(e) => {
                      setStudentId(e.target.value);
                      if (!touched.studentId) markTouched('studentId');
                    }}
                    onBlur={() => markTouched('studentId')}
                    placeholder="STU-2026-0412"
                    className={getInputClass('studentId')}
                  />
                </div>
                {showFieldError('studentId') && (
                  <p className="mt-1 text-xs text-[#EF4444]">
                    {fieldErrors.studentId}
                  </p>
                )}
              </div>
            </div>

            {/* 3. College Email */}
            <div>
              <label
                htmlFor="reg-email"
                className="block text-xs font-semibold text-[#111827]"
              >
                College Email
              </label>
              <div className="mt-1.5 relative">
                <Mail className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (!touched.email) markTouched('email');
                  }}
                  onBlur={() => markTouched('email')}
                  placeholder="Enter your college email"
                  className={getInputClass('email')}
                />
              </div>
              {showFieldError('email') && (
                <p className="mt-1 text-xs text-[#EF4444]">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            {/* 4. Searchable Department Dropdown */}
            <div ref={deptContainerRef} className="relative">
              <label
                htmlFor="reg-dept-btn"
                className="block text-xs font-semibold text-[#111827]"
              >
                Department
              </label>
              <div className="mt-1.5 relative">
                <Building2 className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none z-10" />
                <button
                  id="reg-dept-btn"
                  type="button"
                  aria-haspopup="listbox"
                  aria-expanded={deptOpen}
                  onClick={() => {
                    setDeptOpen((o) => !o);
                    setDeptHighlightIdx(0);
                  }}
                  className={cn(
                    getInputClass('department', 'text-left pr-16 flex items-center cursor-pointer'),
                    !department && 'text-[#64748B]/75'
                  )}
                >
                  <span className="truncate">
                    {department || 'Select your department'}
                  </span>
                </button>

                {department && (
                  <button
                    type="button"
                    aria-label="Clear selected department"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDepartment('');
                      markTouched('department');
                    }}
                    className="absolute right-9 top-1/2 -translate-y-1/2 rounded p-1 text-[#64748B] hover:text-[#111827] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}

                <ChevronDown
                  className={cn(
                    'w-4 h-4 text-[#64748B] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-transform duration-150',
                    deptOpen && 'rotate-180'
                  )}
                />
              </div>

              {deptOpen && (
                <div className="absolute left-0 right-0 z-30 mt-1.5 rounded-[12px] border border-[#E2E8F0] bg-white shadow-lg overflow-hidden">
                  <div className="p-2 border-b border-slate-100 relative">
                    <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-4.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      ref={deptSearchInputRef}
                      type="text"
                      value={deptSearch}
                      onChange={(e) => {
                        setDeptSearch(e.target.value);
                        setDeptHighlightIdx(0);
                      }}
                      onKeyDown={handleDeptKeyDown}
                      placeholder="Search department..."
                      className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] pl-8 pr-3 py-1.5 text-xs text-[#111827] focus:outline-none focus:border-[#5145E5]"
                    />
                  </div>
                  <ul
                    role="listbox"
                    className="max-h-48 overflow-y-auto py-1 text-sm"
                  >
                    {filteredDepartments.length === 0 ? (
                      <li className="px-3.5 py-2.5 text-xs text-[#64748B] text-center">
                        No matching department found.
                      </li>
                    ) : (
                      filteredDepartments.map((dept, idx) => {
                        const isSelected = department === dept;
                        const isHighlighted = idx === deptHighlightIdx;
                        return (
                          <li
                            key={dept}
                            role="option"
                            aria-selected={isSelected}
                            onMouseEnter={() => setDeptHighlightIdx(idx)}
                            onClick={() => {
                              setDepartment(dept);
                              setDeptOpen(false);
                              setDeptSearch('');
                              markTouched('department');
                            }}
                            className={cn(
                              'flex items-center justify-between px-3.5 py-2 text-xs cursor-pointer transition-colors',
                              isSelected
                                ? 'bg-indigo-50 font-semibold text-[#5145E5]'
                                : isHighlighted
                                  ? 'bg-slate-50 text-[#111827]'
                                  : 'text-[#111827]'
                            )}
                          >
                            <span>{dept}</span>
                            {isSelected && <Check className="w-3.5 h-3.5" />}
                          </li>
                        );
                      })
                    )}
                  </ul>
                </div>
              )}

              {showFieldError('department') && (
                <p className="mt-1 text-xs text-[#EF4444]">
                  {fieldErrors.department}
                </p>
              )}
            </div>

            {/* 5. Aligned Password & Confirm Password */}
            <div className="space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="reg-password"
                    className="block text-xs font-semibold text-[#111827]"
                  >
                    Password
                  </label>
                  <div className="mt-1.5 relative">
                    <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="reg-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (!touched.password) markTouched('password');
                      }}
                      onBlur={() => markTouched('password')}
                      placeholder="Min. 8 characters"
                      className={getInputClass('password', 'pr-10')}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#111827] cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {showFieldError('password') && (
                    <p className="mt-1 text-xs text-[#EF4444]">
                      {fieldErrors.password}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="reg-confirm"
                    className="block text-xs font-semibold text-[#111827]"
                  >
                    Confirm Password
                  </label>
                  <div className="mt-1.5 relative">
                    <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="reg-confirm"
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        if (!touched.confirmPassword) markTouched('confirmPassword');
                      }}
                      onBlur={() => markTouched('confirmPassword')}
                      placeholder="Repeat password"
                      className={getInputClass('confirmPassword', 'pr-10')}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((s) => !s)}
                      aria-label={
                        showConfirmPassword
                          ? 'Hide confirm password'
                          : 'Show confirm password'
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#111827] cursor-pointer"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {showFieldError('confirmPassword') && (
                    <p className="mt-1 text-xs text-[#EF4444]">
                      {fieldErrors.confirmPassword}
                    </p>
                  )}
                </div>
              </div>

              {/* Password Strength Indicator & Checklist */}
              {(password.length > 0 || touched.password || submitAttempted) && (
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#64748B]">
                      Password Strength
                    </span>
                    <span
                      className={cn(
                        'font-semibold',
                        passwordStrength === 'Strong'
                          ? 'text-[#10B981]'
                          : passwordStrength === 'Medium'
                            ? 'text-[#F59E0B]'
                            : 'text-[#EF4444]'
                      )}
                    >
                      {passwordStrength}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[0, 1, 2].map((bar) => (
                      <div
                        key={bar}
                        className={cn(
                          'h-1.5 rounded-full transition-colors',
                          (passwordStrength === 'Weak' && bar === 0 && password.length > 0) ||
                            (passwordStrength === 'Medium' && bar <= 1) ||
                            passwordStrength === 'Strong'
                            ? passwordStrength === 'Strong'
                              ? 'bg-[#10B981]'
                              : passwordStrength === 'Medium'
                                ? 'bg-[#F59E0B]'
                                : 'bg-[#EF4444]'
                            : 'bg-slate-200'
                        )}
                      />
                    ))}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1 text-[11px]">
                    {[
                      { ok: passwordChecks.minLength, label: 'Minimum 8 characters' },
                      { ok: passwordChecks.upper, label: 'At least one uppercase letter' },
                      { ok: passwordChecks.lower, label: 'At least one lowercase letter' },
                      { ok: passwordChecks.number, label: 'At least one number' },
                      { ok: passwordChecks.special, label: 'At least one special character' },
                    ].map((rule) => (
                      <div
                        key={rule.label}
                        className={cn(
                          'flex items-center gap-1.5',
                          rule.ok ? 'text-[#10B981]' : 'text-[#64748B]'
                        )}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>{rule.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Terms & Conditions */}
            <div>
              <label className="flex items-start gap-2.5 text-xs text-[#64748B] cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => {
                    setAgreeTerms(e.target.checked);
                    markTouched('terms');
                  }}
                  className="mt-0.5 h-4 w-4 rounded border-[#E2E8F0] text-[#5145E5] focus:ring-[#5145E5] shrink-0"
                />
                <span>I agree to the Terms &amp; Conditions.</span>
              </label>
              {showFieldError('terms') && (
                <p className="mt-1 text-xs text-[#EF4444]">
                  {fieldErrors.terms}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full h-[44px] mt-1 inline-flex items-center justify-center gap-2 rounded-[8px] bg-[#5145E5] px-4 text-[15px] font-semibold text-[#FFFFFF] hover:bg-[#4338CA] hover:-translate-y-0.5 hover:shadow-md disabled:opacity-60 disabled:pointer-events-none transition-all duration-200 cursor-pointer"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {submitting ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p className="mt-4 text-center text-xs text-[#64748B]">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-[#5145E5] hover:underline"
            >
              Sign In
            </Link>
          </p>
        </div>
      </div>

      <footer className="mt-3 text-center text-xs text-[#64748B]">
        © 2026 FindIt. Campus Lost &amp; Found.
      </footer>
    </div>
  );
}
