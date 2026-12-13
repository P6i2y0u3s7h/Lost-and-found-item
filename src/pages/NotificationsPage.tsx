import {
  Bell,
  CheckCheck,
  CheckCircle2,
  ClipboardCheck,
  MessageSquare,
  PackageCheck,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppData } from '../context/AppDataContext';
import { cn, formatTimeAgo } from '../lib/utils';
import type { NotificationType } from '../types';

export function NotificationsPage() {
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
  } = useAppData();
  const [filter, setFilter] = useState<'all' | NotificationType>('all');

  const filtered = useMemo(() => {
    if (filter === 'all') return notifications;
    return notifications.filter((n) => n.type === filter);
  }, [notifications, filter]);

  const iconMap: Record<
    NotificationType,
    { icon: typeof Bell; color: string }
  > = {
    match: { icon: Sparkles, color: 'bg-indigo-50 text-[#4F46E5]' },
    recovery_request: {
      icon: ClipboardCheck,
      color: 'bg-amber-50 text-[#F59E0B]',
    },
    request_approved: {
      icon: CheckCircle2,
      color: 'bg-emerald-50 text-[#10B981]',
    },
    request_rejected: {
      icon: XCircle,
      color: 'bg-red-50 text-[#EF4444]',
    },
    message: { icon: MessageSquare, color: 'bg-violet-50 text-[#8B5CF6]' },
    item_recovered: {
      icon: PackageCheck,
      color: 'bg-emerald-50 text-[#10B981]',
    },
    system: { icon: Bell, color: 'bg-slate-100 text-[#64748B]' },
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Stay updated on smart matches, recovery requests, and campus messages.
          </p>
        </div>

        <button
          type="button"
          onClick={markAllNotificationsRead}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <CheckCheck className="w-4 h-4 text-[#4F46E5]" />
          Mark All as Read
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'all', label: 'All' },
          { key: 'match', label: 'New Match Found' },
          { key: 'recovery_request', label: 'Recovery Request' },
          { key: 'request_approved', label: 'Request Approved' },
          { key: 'message', label: 'New Message' },
          { key: 'item_recovered', label: 'Item Recovered' },
          { key: 'system', label: 'System Updates' },
        ].map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key as 'all' | NotificationType)}
            className={cn(
              'rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
              filter === f.key
                ? 'bg-[#4F46E5] text-white'
                : 'bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]'
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="saas-card rounded-2xl p-12 text-center">
          <Bell className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="mt-3 font-display text-lg font-semibold text-[#0F172A]">
            You&apos;re all caught up
          </h3>
          <p className="mt-1 text-sm text-[#64748B]">
            No notifications match this filter.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((notif) => {
            const meta = iconMap[notif.type];
            const Icon = meta.icon;
            return (
              <div
                key={notif.id}
                onClick={() => markNotificationRead(notif.id)}
                className={cn(
                  'saas-card rounded-2xl p-4 flex items-start gap-4 transition-colors cursor-pointer',
                  !notif.read && 'border-indigo-200 bg-indigo-50/25'
                )}
              >
                <div
                  className={cn(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                    meta.color
                  )}
                >
                  <Icon className="w-5 h-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#0F172A]">
                      {notif.title}
                    </p>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs text-[#64748B]">
                        {formatTimeAgo(notif.createdAt)}
                      </span>
                      {!notif.read && (
                        <span className="h-2 w-2 rounded-full bg-[#4F46E5]" />
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteNotification(notif.id);
                        }}
                        aria-label="Delete notification"
                        className="rounded-lg p-1 text-[#64748B] hover:bg-red-50 hover:text-[#EF4444] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-1 text-xs sm:text-sm text-[#64748B]">
                    {notif.message}
                  </p>
                  {notif.link && (
                    <Link
                      to={notif.link}
                      className="mt-2 inline-block text-xs font-semibold text-[#4F46E5] hover:underline"
                    >
                      Open →
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
