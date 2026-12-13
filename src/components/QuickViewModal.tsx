import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Calendar, MapPin, ShieldCheck, Tag, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn, formatDate } from '../lib/utils';
import type { ItemReport } from '../types';

interface QuickViewModalProps {
  item: ItemReport | null;
  onClose: () => void;
}

export function QuickViewModal({ item, onClose }: QuickViewModalProps) {
  return (
    <AnimatePresence>
      {item && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl border border-[#E2E8F0]"
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute right-4 top-4 z-10 rounded-full bg-white/90 p-2 text-slate-600 shadow-sm hover:bg-white hover:text-[#0F172A] transition-colors"
              aria-label="Close quick view"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="relative aspect-square md:aspect-auto bg-slate-100">
                <img
                  src={item.images[0]}
                  alt={item.title}
                  className="h-full w-full object-cover"
                />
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

              <div className="p-6 flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-medium text-[#4F46E5]">
                    <Tag className="w-3 h-3" />
                    {item.category}
                  </div>
                  <h3 className="mt-3 font-display text-xl font-bold text-[#0F172A]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#64748B] leading-relaxed">
                    {item.description}
                  </p>

                  <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-sm">
                    <div className="flex items-center gap-2 text-[#0F172A]">
                      <MapPin className="w-4 h-4 text-[#4F46E5]" />
                      <span>{item.location}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[#64748B]">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      <span>
                        {formatDate(item.date)} • {item.approximateTime}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[#64748B]">
                      <ShieldCheck className="w-4 h-4 text-[#10B981]" />
                      <span>
                        Reported by {item.anonymous ? 'Anonymous Student' : item.reporterName}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex items-center gap-3">
                  <Link
                    to={`/items/${item.id}`}
                    onClick={onClose}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#4F46E5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
                  >
                    Open Full Details
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
