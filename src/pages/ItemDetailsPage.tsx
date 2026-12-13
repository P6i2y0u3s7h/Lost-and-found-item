import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  CheckCircle2,
  Clock,
  Flag,
  MapPin,
  MessageSquare,
  ShieldCheck,
  Tag,
  UserCheck,
  X,
  ZoomIn,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { cn, formatDate } from '../lib/utils';

export function ItemDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    items,
    savedItemIds,
    toggleSaveItem,
    incrementItemViews,
    createRecoveryRequest,
    startOrGetConversation,
    submitComplaint,
  } = useAppData();

  const item = items.find((i) => i.id === id);

  const [activeImage, setActiveImage] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  const [claimOpen, setClaimOpen] = useState(false);
  const [proofText, setProofText] = useState('');
  const [characteristics, setCharacteristics] = useState('');
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [claimSuccess, setClaimSuccess] = useState(false);

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Suspicious or Fake Listing');
  const [reportDetails, setReportDetails] = useState('');
  const [reportSuccess, setReportSuccess] = useState(false);

  useEffect(() => {
    if (item) {
      incrementItemViews(item.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (!item) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <h1 className="font-display text-2xl font-bold text-[#0F172A]">
            Item Not Found
          </h1>
          <p className="mt-2 text-sm text-[#64748B]">
            This listing may have been removed or already recovered.
          </p>
          <Link
            to="/browse"
            className="mt-6 rounded-xl bg-[#4F46E5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Back to Browse
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const isSaved = savedItemIds.includes(item.id);
  const isOwner = user?.id === item.reporterId;

  const handleClaimSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    if (!proofText.trim()) return;
    await createRecoveryRequest(
      item,
      proofText.trim(),
      proofFile,
      characteristics.trim()
    );
    setClaimSuccess(true);
    setTimeout(() => {
      setClaimOpen(false);
      setClaimSuccess(false);
      setProofText('');
      setCharacteristics('');
      setProofFile(null);
      navigate('/dashboard/requests');
    }, 1100);
  };

  const handleContactFinder = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    const conv = startOrGetConversation(
      item.reporterId,
      {
        name: item.anonymous ? 'Anonymous Student' : item.reporterName,
        avatar: item.reporterAvatar,
        department: item.reporterDepartment,
      },
      { id: item.id, title: item.title }
    );
    navigate(`/dashboard/messages?conv=${conv.id}`);
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitComplaint(item, reportReason, reportDetails);
    setReportSuccess(true);
    setTimeout(() => {
      setReportOpen(false);
      setReportSuccess(false);
      setReportDetails('');
    }, 1000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#64748B] hover:text-[#0F172A] mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to listings
        </button>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Image Gallery + Zoom */}
          <div className="lg:col-span-6 space-y-4">
            <div className="saas-card relative aspect-[4/3] overflow-hidden rounded-2xl bg-slate-100 group">
              <img
                src={item.images[activeImage] || item.images[0]}
                alt={item.title}
                onClick={() => setZoomOpen(true)}
                className="h-full w-full object-cover cursor-zoom-in transition-transform duration-300 group-hover:scale-[1.02]"
              />
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-xl bg-white/95 px-3 py-2 text-xs font-semibold text-[#0F172A] shadow-sm hover:bg-white cursor-pointer"
              >
                <ZoomIn className="w-4 h-4 text-[#4F46E5]" />
                Zoom
              </button>
              <span
                className={cn(
                  'absolute left-4 top-4 rounded-full px-3 py-1 text-xs font-semibold text-white shadow-xs',
                  item.status === 'recovered'
                    ? 'bg-emerald-500'
                    : item.type === 'lost'
                      ? 'bg-red-500'
                      : 'bg-[#10B981]'
                )}
              >
                {item.status === 'recovered'
                  ? 'Recovered'
                  : item.type === 'lost'
                    ? 'Lost Item'
                    : 'Found Item'}
              </span>
            </div>

            {item.images.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-1">
                {item.images.map((img, idx) => (
                  <button
                    key={img + idx}
                    type="button"
                    onClick={() => setActiveImage(idx)}
                    className={cn(
                      'h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition-all cursor-pointer',
                      activeImage === idx
                        ? 'border-[#4F46E5] ring-2 ring-indigo-500/20'
                        : 'border-transparent opacity-75 hover:opacity-100'
                    )}
                  >
                    <img
                      src={img}
                      alt={`${item.title} thumbnail ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Details & Actions */}
          <div className="lg:col-span-6">
            <div className="saas-card rounded-2xl p-6 sm:p-8">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1 text-xs font-semibold text-[#4F46E5]">
                  <Tag className="w-3.5 h-3.5" />
                  {item.category}
                </span>
                <span className="text-xs font-medium text-[#64748B] capitalize">
                  Status: <strong className="text-[#0F172A]">{item.status}</strong>
                </span>
              </div>

              <h1 className="mt-4 font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
                {item.title}
              </h1>

              <p className="mt-3 text-sm sm:text-base text-[#64748B] leading-relaxed">
                {item.description}
              </p>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-slate-100 bg-[#F8FAFC] p-4">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#4F46E5] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-[#64748B]">Campus Location</p>
                    <p className="text-sm font-semibold text-[#0F172A]">
                      {item.location}
                    </p>
                    {item.locationDetails && (
                      <p className="text-xs text-[#64748B] mt-0.5">
                        {item.locationDetails}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Calendar className="w-4 h-4 text-[#8B5CF6] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-[#64748B]">Date &amp; Time</p>
                    <p className="text-sm font-semibold text-[#0F172A]">
                      {formatDate(item.date)}
                    </p>
                    <p className="text-xs text-[#64748B] mt-0.5 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Approx. {item.approximateTime}
                    </p>
                  </div>
                </div>

                {(item.brand || item.color) && (
                  <div className="sm:col-span-2 flex flex-wrap gap-4 pt-2 border-t border-slate-200/70 text-xs">
                    {item.brand && (
                      <span className="text-[#64748B]">
                        Brand: <strong className="text-[#0F172A]">{item.brand}</strong>
                      </span>
                    )}
                    {item.color && (
                      <span className="text-[#64748B]">
                        Color: <strong className="text-[#0F172A]">{item.color}</strong>
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Reported By (Privacy Protected) */}
              <div className="mt-6 flex items-center justify-between rounded-xl border border-[#E2E8F0] p-4">
                <div className="flex items-center gap-3">
                  {item.anonymous || !item.reporterAvatar ? (
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-[#4F46E5]">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                  ) : (
                    <img
                      src={item.reporterAvatar}
                      alt={item.reporterName}
                      className="h-10 w-10 rounded-xl object-cover"
                    />
                  )}
                  <div>
                    <p className="text-sm font-semibold text-[#0F172A]">
                      {item.anonymous ? 'Anonymous Verified Student' : item.reporterName}
                    </p>
                    <p className="text-xs text-[#64748B]">
                      {item.reporterDepartment} • Sensitive IDs hidden
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-[#10B981]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Verified
                </span>
              </div>

              {/* Actions */}
              <div className="mt-6 space-y-3">
                {!isOwner && item.status !== 'recovered' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setClaimOpen(true)}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#4F46E5] px-4 py-3 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700 transition-colors cursor-pointer"
                    >
                      <UserCheck className="w-4 h-4" />
                      {item.type === 'found' ? 'This Is My Item' : 'I Found This Item'}
                    </button>

                    <button
                      type="button"
                      onClick={handleContactFinder}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 text-sm font-semibold text-[#0F172A] hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <MessageSquare className="w-4 h-4 text-[#4F46E5]" />
                      Contact {item.type === 'found' ? 'Finder' : 'Owner'}
                    </button>
                  </div>
                )}

                <div className="flex items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => toggleSaveItem(item.id)}
                    className={cn(
                      'inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer',
                      isSaved
                        ? 'border-indigo-200 bg-indigo-50 text-[#4F46E5]'
                        : 'border-[#E2E8F0] bg-white text-[#64748B] hover:text-[#0F172A]'
                    )}
                  >
                    <Bookmark className={cn('w-3.5 h-3.5', isSaved && 'fill-current')} />
                    {isSaved ? 'Saved Item' : 'Save Item'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setReportOpen(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#EF4444] transition-colors cursor-pointer"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    Report This Listing
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />

      {/* Image Zoom Modal */}
      <AnimatePresence>
        {zoomOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-xs">
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              className="absolute right-6 top-6 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/25 cursor-pointer"
              aria-label="Close zoom"
            >
              <X className="w-5 h-5" />
            </button>
            <motion.img
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              src={item.images[activeImage] || item.images[0]}
              alt={item.title}
              className="max-h-[85vh] max-w-[92vw] rounded-2xl object-contain shadow-2xl"
            />
          </div>
        )}
      </AnimatePresence>

      {/* Claim / Recovery Proof Modal */}
      <AnimatePresence>
        {claimOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-[#E2E8F0]"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-[#0F172A]">
                  Verify Ownership
                </h3>
                <button
                  type="button"
                  onClick={() => setClaimOpen(false)}
                  className="rounded-lg p-1 text-[#64748B] hover:bg-slate-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="mt-1.5 text-xs text-[#64748B]">
                Provide private identifying details (e.g., wallpaper, serial
                digits, stickers, or contents) so the finder can verify your
                claim.
              </p>

              {claimSuccess ? (
                <div className="py-8 text-center">
                  <CheckCircle2 className="w-12 h-12 text-[#10B981] mx-auto" />
                  <p className="mt-3 font-display font-semibold text-[#0F172A]">
                    Recovery Request Sent!
                  </p>
                </div>
              ) : (
                <form onSubmit={handleClaimSubmit} className="mt-4 space-y-4">
                  <textarea
                    required
                    rows={3}
                    value={proofText}
                    onChange={(e) => setProofText(e.target.value)}
                    placeholder="Ownership description (how/where you lost it)..."
                    className="w-full rounded-xl border border-[#E2E8F0] p-3 text-sm focus-ring"
                  />
                  <input
                    type="text"
                    value={characteristics}
                    onChange={(e) => setCharacteristics(e.target.value)}
                    placeholder="Identifying characteristics (serial digits, stickers, wallpaper)..."
                    className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2.5 text-sm focus-ring"
                  />
                  <div>
                    <label className="block text-xs font-medium text-[#64748B] mb-1">
                      Optional Proof Photo (Private — only visible to reporter &amp; admin)
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setProofFile(e.target.files?.[0] || null)}
                      className="w-full text-xs text-[#64748B] file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#4F46E5] hover:file:bg-indigo-100"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setClaimOpen(false)}
                      className="rounded-xl border border-[#E2E8F0] px-4 py-2 text-sm font-medium text-[#0F172A]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl bg-[#4F46E5] px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 cursor-pointer"
                    >
                      Submit Request
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Report Listing Modal */}
      <AnimatePresence>
        {reportOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-[#E2E8F0]"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-[#0F172A]">
                  Report This Listing
                </h3>
                <button
                  type="button"
                  onClick={() => setReportOpen(false)}
                  className="rounded-lg p-1 text-[#64748B] hover:bg-slate-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {reportSuccess ? (
                <div className="py-8 text-center">
                  <CheckCircle2 className="w-10 h-10 text-[#10B981] mx-auto" />
                  <p className="mt-2 text-sm font-semibold text-[#0F172A]">
                    Report submitted to Campus Admin.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleReportSubmit} className="mt-4 space-y-3">
                  <select
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2.5 text-sm focus-ring"
                  >
                    <option>Suspicious or Fake Listing</option>
                    <option>Duplicate Report</option>
                    <option>Inappropriate Content</option>
                    <option>Already Returned</option>
                  </select>
                  <textarea
                    required
                    rows={3}
                    value={reportDetails}
                    onChange={(e) => setReportDetails(e.target.value)}
                    placeholder="Provide brief context for moderators..."
                    className="w-full rounded-xl border border-[#E2E8F0] p-3 text-sm focus-ring"
                  />
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setReportOpen(false)}
                      className="rounded-xl border border-[#E2E8F0] px-4 py-2 text-sm font-medium"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl bg-[#EF4444] px-4 py-2 text-sm font-semibold text-white hover:bg-red-600 cursor-pointer"
                    >
                      Submit Report
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
