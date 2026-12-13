import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeftRight,
  Calendar,
  CheckCircle2,
  Eye,
  MapPin,
  ShieldCheck,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppData } from '../context/AppDataContext';
import { cn, formatDate } from '../lib/utils';
import type { SmartMatch } from '../types';

export function SmartMatchesPage() {
  const { smartMatches, dismissMatch, createRecoveryRequest } = useAppData();
  const navigate = useNavigate();

  const [selectedMatch, setSelectedMatch] = useState<SmartMatch | null>(null);
  const [verifyMatch, setVerifyMatch] = useState<SmartMatch | null>(null);
  const [proofText, setProofText] = useState('');

  const handleRequestVerification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyMatch || !proofText.trim()) return;
    createRecoveryRequest(verifyMatch.foundItem, proofText.trim());
    setVerifyMatch(null);
    setProofText('');
    navigate('/dashboard/requests');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-[#4F46E5]">
            <Sparkles className="w-3.5 h-3.5" />
            Real-Time Attribute Scoring
          </div>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
            Smart Matches
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Our intelligent matching system helps connect lost items with their
            possible owners.
          </p>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-xs font-medium text-[#64748B]">
          Active High-Confidence Pairs:{' '}
          <strong className="text-[#0F172A]">{smartMatches.length}</strong>
        </div>
      </div>

      {smartMatches.length === 0 ? (
        <div className="saas-card rounded-2xl p-12 text-center">
          <Sparkles className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="mt-3 font-display text-lg font-semibold text-[#0F172A]">
            No Active Smart Matches
          </h3>
          <p className="mt-1 text-sm text-[#64748B] max-w-md mx-auto">
            As soon as new lost or found reports match in category, color,
            location, and date range, they will appear here automatically.
          </p>
          <Link
            to="/dashboard/browse"
            className="mt-5 inline-flex rounded-xl bg-[#4F46E5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Browse All Reports
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {smartMatches.map((match) => (
            <motion.div
              key={match.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="saas-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between"
            >
              <div>
                {/* Header with Match Percentage */}
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold',
                        match.score >= 85
                          ? 'bg-emerald-50 text-[#10B981]'
                          : match.score >= 65
                            ? 'bg-indigo-50 text-[#4F46E5]'
                            : 'bg-amber-50 text-[#F59E0B]'
                      )}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {match.score}% Match
                    </span>
                    <span className="text-xs text-[#64748B]">
                      {match.lostItem.category}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedMatch(match)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] hover:underline cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    View Match Details
                  </button>
                </div>

                {/* Lost vs Found Visual Comparison */}
                <div className="mt-4 grid grid-cols-11 items-center gap-2">
                  <div className="col-span-5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2.5">
                    <span className="inline-block rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-semibold text-red-700">
                      Lost Item
                    </span>
                    <div className="mt-2 aspect-[4/3] overflow-hidden rounded-lg bg-white">
                      <img
                        src={match.lostItem.images[0]}
                        alt={match.lostItem.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <p className="mt-2 text-xs font-semibold text-[#0F172A] truncate">
                      {match.lostItem.title}
                    </p>
                    <p className="text-[11px] text-[#64748B] truncate">
                      {match.lostItem.location}
                    </p>
                  </div>

                  <div className="col-span-1 flex justify-center">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-50 text-[#4F46E5]">
                      <ArrowLeftRight className="w-4 h-4" />
                    </div>
                  </div>

                  <div className="col-span-5 rounded-xl border border-indigo-200 bg-indigo-50/30 p-2.5">
                    <span className="inline-block rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                      Found Item
                    </span>
                    <div className="mt-2 aspect-[4/3] overflow-hidden rounded-lg bg-white">
                      <img
                        src={match.foundItem.images[0]}
                        alt={match.foundItem.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <p className="mt-2 text-xs font-semibold text-[#0F172A] truncate">
                      {match.foundItem.title}
                    </p>
                    <p className="text-[11px] text-[#64748B] truncate">
                      {match.foundItem.location}
                    </p>
                  </div>
                </div>

                {/* Matching Attributes & Similarity Bars */}
                <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[#F8FAFC] p-3 border border-slate-100">
                  <div>
                    <div className="flex justify-between text-[11px] font-medium text-[#64748B]">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#4F46E5]" />
                        Location Similarity
                      </span>
                      <span className="font-semibold text-[#0F172A]">
                        {match.locationSimilarity}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#4F46E5]"
                        style={{ width: `${match.locationSimilarity}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] font-medium text-[#64748B]">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-[#8B5CF6]" />
                        Date Similarity
                      </span>
                      <span className="font-semibold text-[#0F172A]">
                        {match.dateSimilarity}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#8B5CF6]"
                        style={{ width: `${match.dateSimilarity}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {match.attributes
                    .filter((a) => a.matched)
                    .map((attr) => (
                      <span
                        key={attr.label}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        {attr.label}
                      </span>
                    ))}
                </div>
              </div>

              {/* Actions */}
              <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setVerifyMatch(match)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#4F46E5] px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Request Verification
                </button>
                <button
                  type="button"
                  onClick={() => dismissMatch(match.id)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-xs font-semibold text-[#64748B] hover:bg-red-50 hover:text-[#EF4444] hover:border-red-200 transition-colors cursor-pointer"
                >
                  <XCircle className="w-4 h-4" />
                  Not a Match
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Match Details Modal */}
      <AnimatePresence>
        {selectedMatch && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl border border-[#E2E8F0]"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <span className="text-xs font-bold text-[#10B981]">
                    {selectedMatch.score}% Confidence Match
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#0F172A]">
                    Matching Breakdown
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedMatch(null)}
                  className="rounded-lg p-1.5 text-[#64748B] hover:bg-slate-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-4 space-y-2.5">
                {selectedMatch.attributes.map((attr) => (
                  <div
                    key={attr.label}
                    className="flex items-center justify-between rounded-xl border border-[#E2E8F0] p-3 text-sm"
                  >
                    <div className="flex items-center gap-2.5">
                      {attr.matched ? (
                        <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                      ) : (
                        <XCircle className="w-4 h-4 text-slate-300" />
                      )}
                      <span className="font-medium text-[#0F172A]">
                        {attr.label}
                      </span>
                    </div>
                    <span className="text-xs text-[#64748B]">{attr.detail}</span>
                  </div>
                ))}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-[#64748B]">
                <div className="rounded-xl bg-[#F8FAFC] p-3">
                  <p className="font-semibold text-[#0F172A]">Lost Report Date</p>
                  <p className="mt-0.5">{formatDate(selectedMatch.lostItem.date)}</p>
                </div>
                <div className="rounded-xl bg-[#F8FAFC] p-3">
                  <p className="font-semibold text-[#0F172A]">Found Report Date</p>
                  <p className="mt-0.5">{formatDate(selectedMatch.foundItem.date)}</p>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedMatch(null)}
                  className="rounded-xl border border-[#E2E8F0] px-4 py-2 text-sm font-medium"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const m = selectedMatch;
                    setSelectedMatch(null);
                    setVerifyMatch(m);
                  }}
                  className="rounded-xl bg-[#4F46E5] px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 cursor-pointer"
                >
                  Request Verification
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Request Verification Modal */}
      <AnimatePresence>
        {verifyMatch && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-[#E2E8F0]"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-[#0F172A]">
                  Request Ownership Verification
                </h3>
                <button
                  type="button"
                  onClick={() => setVerifyMatch(null)}
                  className="rounded-lg p-1 text-[#64748B] hover:bg-slate-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="mt-1.5 text-xs text-[#64748B]">
                Submit unique proof for &ldquo;{verifyMatch.foundItem.title}&rdquo; to
                notify {verifyMatch.foundItem.reporterName}.
              </p>

              <form onSubmit={handleRequestVerification} className="mt-4 space-y-4">
                <textarea
                  required
                  rows={4}
                  value={proofText}
                  onChange={(e) => setProofText(e.target.value)}
                  placeholder="Enter unique serial number, lockscreen detail, or hidden mark..."
                  className="w-full rounded-xl border border-[#E2E8F0] p-3 text-sm focus-ring"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setVerifyMatch(null)}
                    className="rounded-xl border border-[#E2E8F0] px-4 py-2 text-sm font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-[#4F46E5] px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 cursor-pointer"
                  >
                    Send Request
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
