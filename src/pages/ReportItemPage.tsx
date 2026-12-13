import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Save,
  Shield,
  UploadCloud,
  X,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { useAppData } from '../context/AppDataContext';
import { cn, fileToDataUrl } from '../lib/utils';
import { validateImageFile } from '../services/storageService';

const DRAFT_KEY = 'findit_report_draft_v1';

function readDraft(): Record<string, string> {
  try {
    const saved = localStorage.getItem(DRAFT_KEY);
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
}

interface ReportItemPageProps {
  defaultType?: 'lost' | 'found';
  standalone?: boolean;
}

export function ReportItemPage({
  defaultType = 'lost',
  standalone = false,
}: ReportItemPageProps) {
  const { categories, locations, createItemReport } = useAppData();
  const navigate = useNavigate();

  const [initialDraft] = useState(readDraft);
  const [step, setStep] = useState(1);
  const [type, setType] = useState<'lost' | 'found'>(defaultType);
  const [title, setTitle] = useState(() => initialDraft.title || '');
  const [category, setCategory] = useState(
    () => initialDraft.category || categories[0]?.name || 'Electronics'
  );
  const [description, setDescription] = useState(() => initialDraft.description || '');
  const [brand, setBrand] = useState(() => initialDraft.brand || '');
  const [color, setColor] = useState(() => initialDraft.color || '');
  const [images, setImages] = useState<string[]>([]);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const [location, setLocation] = useState(
    () => initialDraft.location || locations[0]?.name || 'Central Library'
  );
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [approximateTime, setApproximateTime] = useState('14:00');
  const [locationDetails, setLocationDetails] = useState(
    () => initialDraft.locationDetails || ''
  );
  const [storageLocation, setStorageLocation] = useState('With Finder');

  const [anonymous, setAnonymous] = useState(false);
  const [preferredContact, setPreferredContact] = useState<
    'in_app_chat' | 'email' | 'campus_desk'
  >('in_app_chat');

  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState('');
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [draftSavedMsg, setDraftSavedMsg] = useState('');
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const submittingRef = useRef(false);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList) return;
    setError('');
    const candidates = Array.from(fileList).slice(0, 4 - images.length);
    const validFiles: File[] = [];
    for (const f of candidates) {
      const err = validateImageFile(f);
      if (err) {
        setError(err);
        return;
      }
      validFiles.push(f);
    }
    const urls = await Promise.all(validFiles.map((f) => fileToDataUrl(f, 800)));
    setImages((prev) => [...prev, ...urls].slice(0, 4));
    setImageFiles((prev) => [...prev, ...validFiles].slice(0, 4));
  };

  const validateStep = (targetStep: number) => {
    setError('');
    if (targetStep > 1 && step === 1) {
      if (!title.trim() || !description.trim()) {
        setError('Please enter an item name and description.');
        return false;
      }
    }
    if (targetStep > 2 && step === 2) {
      if (!location || !date) {
        setError('Please select a campus location and date.');
        return false;
      }
    }
    return true;
  };

  const goNext = () => {
    if (validateStep(step + 1)) {
      setStep((s) => Math.min(4, s + 1));
    }
  };

  const saveDraft = () => {
    localStorage.setItem(
      DRAFT_KEY,
      JSON.stringify({
        type,
        title,
        category,
        description,
        brand,
        color,
        location,
        date,
        approximateTime,
        locationDetails,
      })
    );
    setDraftSavedMsg('Draft saved locally');
    setTimeout(() => setDraftSavedMsg(''), 2500);
  };

  const handleSubmit = async () => {
    if (submittingRef.current) return;
    if (!title.trim() || !description.trim() || !location || !date) {
      setError('Please complete all required item, location, and date fields.');
      return;
    }
    submittingRef.current = true;
    setError('');
    setSubmitting(true);
    setUploadProgress(imageFiles.length > 0 ? 5 : null);
    try {
      const created = await createItemReport(
        {
          type,
          title: title.trim(),
          category,
          description: description.trim(),
          brand: brand.trim(),
          color: color.trim(),
          images,
          imageFiles,
          location,
          locationDetails: locationDetails.trim(),
          storageLocation: type === 'found' ? storageLocation : undefined,
          date,
          approximateTime,
          anonymous,
          preferredContact,
        },
        (pct) => setUploadProgress(pct)
      );
      localStorage.removeItem(DRAFT_KEY);
      setSubmittedId(created.id);
      setTimeout(() => {
        navigate(`/items/${created.id}`);
      }, 1500);
    } catch (err: unknown) {
      console.error('[ReportItemPage] Submit error:', err);
      const msg =
        err instanceof Error
          ? err.message
          : typeof err === 'object' && err !== null && 'message' in err
            ? String((err as { message: unknown }).message)
            : 'Failed to publish report.';
      setError(msg);
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
      setUploadProgress(null);
    }
  };

  const steps = [
    { num: 1, label: 'Item Info' },
    { num: 2, label: 'Location & Date' },
    { num: 3, label: 'Preferences' },
    { num: 4, label: 'Review' },
  ];

  const formBody = (
    <div className={cn('mx-auto max-w-3xl', standalone && 'px-4 py-10 sm:px-6')}>
      {submittedId ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="saas-card rounded-3xl p-8 sm:p-12 text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-[#10B981]"
          >
            <CheckCircle2 className="w-9 h-9" />
          </motion.div>
          <h2 className="mt-5 font-display text-2xl font-bold text-[#0F172A]">
            Report Published Successfully!
          </h2>
          <p className="mt-2 text-sm text-[#64748B] max-w-md mx-auto">
            Your {type} item report is now live on campus and being scanned by our
            AI Smart Matching engine.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to={`/items/${submittedId}`}
              className="rounded-xl bg-[#4F46E5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              View Listing
            </Link>
            <Link
              to="/dashboard/matches"
              className="rounded-xl border border-[#E2E8F0] bg-white px-5 py-2.5 text-sm font-semibold text-[#0F172A] hover:bg-slate-50"
            >
              Check Smart Matches
            </Link>
          </div>
        </motion.div>
      ) : (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
                Report {type === 'lost' ? 'a Lost' : 'a Found'} Item
              </h1>
              <p className="mt-1 text-sm text-[#64748B]">
                Provide accurate details to maximize AI Smart Match accuracy.
              </p>
            </div>

            <div className="inline-flex rounded-xl border border-[#E2E8F0] bg-white p-1 self-start">
              {(['lost', 'found'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={cn(
                    'rounded-lg px-4 py-1.5 text-xs font-semibold capitalize transition-colors cursor-pointer',
                    type === t
                      ? t === 'lost'
                        ? 'bg-red-500 text-white'
                        : 'bg-[#10B981] text-white'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Progress Indicator */}
          <div className="mb-6 grid grid-cols-4 gap-2">
            {steps.map((s) => (
              <div key={s.num} className="space-y-1.5">
                <div
                  className={cn(
                    'h-1.5 rounded-full transition-colors',
                    step >= s.num ? 'bg-[#4F46E5]' : 'bg-slate-200'
                  )}
                />
                <div className="flex items-center gap-1.5 text-xs">
                  <span
                    className={cn(
                      'flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold',
                      step > s.num
                        ? 'bg-[#10B981] text-white'
                        : step === s.num
                          ? 'bg-[#4F46E5] text-white'
                          : 'bg-slate-200 text-[#64748B]'
                    )}
                  >
                    {step > s.num ? <Check className="w-3 h-3" /> : s.num}
                  </span>
                  <span
                    className={cn(
                      'hidden sm:inline font-medium',
                      step >= s.num ? 'text-[#0F172A]' : 'text-[#64748B]'
                    )}
                  >
                    {s.label}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="saas-card rounded-2xl p-6 sm:p-8">
            {error && (
              <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {error}
              </div>
            )}

            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A]">
                        Item Name *
                      </label>
                      <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g., Apple AirPods Pro Case"
                        className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus-ring"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A]">
                        Category *
                      </label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus-ring"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A]">
                      Description *
                    </label>
                    <textarea
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe distinguishing features, stickers, or condition..."
                      className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] p-3.5 text-sm focus-ring"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A]">
                        Brand
                      </label>
                      <input
                        type="text"
                        value={brand}
                        onChange={(e) => setBrand(e.target.value)}
                        placeholder="e.g., Apple, Hydro Flask, Sony"
                        className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus-ring"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A]">
                        Primary Color
                      </label>
                      <input
                        type="text"
                        value={color}
                        onChange={(e) => setColor(e.target.value)}
                        placeholder="e.g., Black, White, Indigo"
                        className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus-ring"
                      />
                    </div>
                  </div>

                  {/* Drag & Drop Image Upload */}
                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                      Upload Images (up to 4)
                    </label>
                    <label
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragActive(true);
                      }}
                      onDragLeave={() => setDragActive(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setDragActive(false);
                        handleFiles(e.dataTransfer.files);
                      }}
                      className={cn(
                        'flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center cursor-pointer transition-colors',
                        dragActive
                          ? 'border-[#4F46E5] bg-indigo-50/60'
                          : 'border-[#E2E8F0] bg-[#F8FAFC] hover:border-indigo-300'
                      )}
                    >
                      <UploadCloud className="w-8 h-8 text-[#4F46E5]" />
                      <p className="mt-2 text-sm font-medium text-[#0F172A]">
                        Drag &amp; drop photos here, or click to browse
                      </p>
                      <p className="mt-0.5 text-xs text-[#64748B]">
                        PNG, JPG up to 5MB each
                      </p>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) => handleFiles(e.target.files)}
                        className="hidden"
                      />
                    </label>

                    {images.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-3">
                        {images.map((img, i) => (
                          <div
                            key={i}
                            className="relative h-20 w-20 rounded-xl overflow-hidden border border-[#E2E8F0]"
                          >
                            <img
                              src={img}
                              alt={`Preview ${i + 1}`}
                              className="h-full w-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                setImages((prev) =>
                                  prev.filter((_, idx) => idx !== i)
                                );
                                setImageFiles((prev) =>
                                  prev.filter((_, idx) => idx !== i)
                                );
                              }}
                              className="absolute right-1 top-1 rounded-full bg-slate-900/75 p-1 text-white hover:bg-red-500"
                              aria-label="Remove image"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A]">
                      Campus Location *
                    </label>
                    <select
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus-ring"
                    >
                      {locations.map((l) => (
                        <option key={l.id} value={l.name}>
                          {l.name} ({l.zone})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A]">
                        {type === 'lost' ? 'Lost Date' : 'Found Date'} *
                      </label>
                      <input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus-ring"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A]">
                        Approximate Time
                      </label>
                      <input
                        type="time"
                        value={approximateTime}
                        onChange={(e) => setApproximateTime(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus-ring"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A]">
                      Additional Location Details
                    </label>
                    <textarea
                      rows={3}
                      value={locationDetails}
                      onChange={(e) => setLocationDetails(e.target.value)}
                      placeholder="e.g., 3rd Floor Quiet Study Pods, near West Window"
                      className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] p-3.5 text-sm focus-ring"
                    />
                  </div>

                  {type === 'found' && (
                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A]">
                        Current Item Storage Location
                      </label>
                      <select
                        value={storageLocation}
                        onChange={(e) => setStorageLocation(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus-ring"
                      >
                        <option value="With Finder">With Finder (Safe Keeping)</option>
                        <option value="Student Union Lost & Found Desk">
                          Student Union Lost &amp; Found Desk
                        </option>
                        <option value="Campus Security Office">
                          Campus Security Office
                        </option>
                        <option value="Central Library Front Desk">
                          Central Library Front Desk
                        </option>
                      </select>
                    </div>
                  )}
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  className="space-y-5"
                >
                  <div className="flex items-start justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                    <div className="flex items-start gap-3">
                      <Shield className="w-5 h-5 text-[#4F46E5] mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-[#0F172A]">
                          Anonymous Reporting
                        </p>
                        <p className="text-xs text-[#64748B] mt-0.5">
                          Hide your name and avatar on public listings. Students
                          can still reach you via secure in-app chat.
                        </p>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={anonymous}
                      onChange={(e) => setAnonymous(e.target.checked)}
                      className="h-5 w-5 rounded border-slate-300 text-[#4F46E5] focus:ring-indigo-500 cursor-pointer"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-2">
                      Preferred Contact Method
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {[
                        {
                          id: 'in_app_chat',
                          label: 'In-App Chat',
                          desc: 'Fastest & private',
                        },
                        {
                          id: 'email',
                          label: 'College Email',
                          desc: 'Verified university mail',
                        },
                        {
                          id: 'campus_desk',
                          label: 'Campus Desk',
                          desc: 'Student Union drop-off',
                        },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            setPreferredContact(
                              opt.id as 'in_app_chat' | 'email' | 'campus_desk'
                            )
                          }
                          className={cn(
                            'rounded-xl border p-3.5 text-left transition-all cursor-pointer',
                            preferredContact === opt.id
                              ? 'border-[#4F46E5] bg-indigo-50/60'
                              : 'border-[#E2E8F0] hover:bg-slate-50'
                          )}
                        >
                          <p className="text-sm font-semibold text-[#0F172A]">
                            {opt.label}
                          </p>
                          <p className="text-xs text-[#64748B] mt-0.5">
                            {opt.desc}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 4 && (
                <motion.div
                  key="step4"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  className="space-y-4"
                >
                  <h3 className="font-display text-lg font-bold text-[#0F172A]">
                    Review Your {type === 'lost' ? 'Lost' : 'Found'} Report
                  </h3>
                  <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-2.5 text-sm">
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">Item:</span>
                      <span className="font-semibold text-[#0F172A]">{title}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">Category:</span>
                      <span className="font-medium text-[#0F172A]">{category}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">Location:</span>
                      <span className="font-medium text-[#0F172A]">{location}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">Date &amp; Time:</span>
                      <span className="font-medium text-[#0F172A]">
                        {date} at {approximateTime}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">Privacy:</span>
                      <span className="font-medium text-[#0F172A]">
                        {anonymous ? 'Anonymous' : 'Public Profile'}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-[#64748B]">
                    {description}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {uploadProgress !== null && (
              <div className="mt-6 rounded-xl border border-indigo-100 bg-indigo-50/60 p-3.5">
                <div className="flex items-center justify-between text-xs font-semibold text-[#4F46E5] mb-1.5">
                  <span>Uploading images to Firebase Storage...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="h-2 rounded-full bg-indigo-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#4F46E5] transition-all duration-200"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Footer Controls */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
              <div className="flex items-center gap-2">
                {step > 1 && (
                  <button
                    type="button"
                    onClick={() => setStep((s) => s - 1)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-medium text-[#0F172A] hover:bg-slate-50 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back
                  </button>
                )}
                <button
                  type="button"
                  onClick={saveDraft}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  Save as Draft
                </button>
                {draftSavedMsg && (
                  <span className="text-xs font-medium text-[#10B981]">
                    {draftSavedMsg}
                  </span>
                )}
              </div>

              {step < 4 ? (
                <button
                  type="button"
                  onClick={goNext}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 cursor-pointer"
                >
                  Continue
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSubmit}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#10B981] px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-600 disabled:opacity-60 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {submitting ? 'Publishing Report...' : 'Submit Report'}
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );

  if (standalone) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
        <Navbar />
        <main className="flex-1">{formBody}</main>
        <Footer />
      </div>
    );
  }

  return formBody;
}
