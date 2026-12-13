import { motion } from 'framer-motion';
import {
  ArrowRight,
  Bookmark,
  Calendar,
  Eye,
  MapPin,
  Tag,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn, formatDate } from '../lib/utils';
import type { ItemReport } from '../types';

interface ItemCardProps {
  item: ItemReport;
  view?: 'grid' | 'list';
  isSaved?: boolean;
  onToggleSave?: (id: string) => void;
  onQuickView?: (item: ItemReport) => void;
}

export function ItemCard({
  item,
  view = 'grid',
  isSaved = false,
  onToggleSave,
  onQuickView,
}: ItemCardProps) {
  const isLost = item.type === 'lost';
  const isRecovered = item.status === 'recovered';

  if (view === 'list') {
    return (
      <motion.div
        layout
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="saas-card saas-card-hover rounded-2xl p-4 flex flex-col sm:flex-row gap-4 items-stretch sm:items-center"
      >
        <div className="relative w-full sm:w-44 h-44 sm:h-32 shrink-0 overflow-hidden rounded-xl bg-slate-100">
          <img
            src={item.images[0]}
            alt={item.title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
          />
          <span
            className={cn(
              'absolute left-2.5 top-2.5 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold shadow-xs',
              isRecovered
                ? 'bg-emerald-500 text-white'
                : isLost
                  ? 'bg-red-500 text-white'
                  : 'bg-[#10B981] text-white'
            )}
          >
            {isRecovered ? 'Recovered' : isLost ? 'Lost' : 'Found'}
          </span>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#4F46E5]">
                <Tag className="w-3 h-3" />
                {item.category}
              </span>
              <h3 className="mt-1 font-display text-base font-semibold text-[#0F172A] truncate">
                {item.title}
              </h3>
            </div>
            {onToggleSave && (
              <button
                type="button"
                onClick={() => onToggleSave(item.id)}
                className={cn(
                  'rounded-lg p-2 transition-colors border',
                  isSaved
                    ? 'border-indigo-200 bg-indigo-50 text-[#4F46E5]'
                    : 'border-transparent text-[#64748B] hover:bg-slate-100'
                )}
                aria-label={isSaved ? 'Remove bookmark' : 'Save item'}
              >
                <Bookmark className={cn('w-4 h-4', isSaved && 'fill-current')} />
              </button>
            )}
          </div>

          <p className="mt-1.5 text-sm text-[#64748B] line-clamp-2">
            {item.description}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#64748B]">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              {item.location}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              {formatDate(item.date)}
            </span>
          </div>
        </div>

        <div className="flex sm:flex-col items-center sm:items-end justify-end gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
          {onQuickView && (
            <button
              type="button"
              onClick={() => onQuickView(item)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#0F172A] hover:bg-slate-50 transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
              Quick View
            </button>
          )}
          <Link
            to={`/items/${item.id}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-700 transition-colors"
          >
            View Details
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="saas-card saas-card-hover group rounded-2xl overflow-hidden flex flex-col"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        <img
          src={item.images[0]}
          alt={item.title}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/35 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          <span
            className={cn(
              'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold shadow-xs backdrop-blur-xs',
              isRecovered
                ? 'bg-emerald-500/95 text-white'
                : isLost
                  ? 'bg-red-500/95 text-white'
                  : 'bg-[#10B981]/95 text-white'
            )}
          >
            {isRecovered ? 'Recovered' : isLost ? 'Lost' : 'Found'}
          </span>
        </div>

        <div className="absolute right-3 top-3 flex items-center gap-1.5">
          {onToggleSave && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                onToggleSave(item.id);
              }}
              className={cn(
                'rounded-full p-2 backdrop-blur-md transition-all shadow-xs',
                isSaved
                  ? 'bg-[#4F46E5] text-white'
                  : 'bg-white/90 text-slate-700 hover:bg-white'
              )}
              aria-label={isSaved ? 'Remove bookmark' : 'Save item'}
            >
              <Bookmark className={cn('w-3.5 h-3.5', isSaved && 'fill-current')} />
            </button>
          )}
        </div>

        {onQuickView && (
          <button
            type="button"
            onClick={() => onQuickView(item)}
            className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-xl bg-white/95 px-3 py-1.5 text-xs font-medium text-[#0F172A] shadow-sm opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 hover:bg-white cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-[#4F46E5]" />
            Quick View
          </button>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1 font-medium text-[#4F46E5] bg-indigo-50 px-2 py-0.5 rounded-md">
            {item.category}
          </span>
          <span className="text-[#64748B] flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            {formatDate(item.date)}
          </span>
        </div>

        <h3 className="mt-2.5 font-display text-base font-semibold text-[#0F172A] line-clamp-1">
          {item.title}
        </h3>

        <div className="mt-2 flex items-center gap-1.5 text-xs text-[#64748B]">
          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="truncate">{item.location}</span>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
          <span className="text-xs text-[#64748B] truncate">
            {item.anonymous ? 'Anonymous' : item.reporterName}
          </span>
          <Link
            to={`/items/${item.id}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] hover:text-indigo-700 transition-colors"
          >
            View Details
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
