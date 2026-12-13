import { motion } from 'framer-motion';
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  Clock,
  FolderPlus,
  MessageSquare,
  PackageCheck,
  PlusCircle,
  Search,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { formatTimeAgo } from '../lib/utils';

export function DashboardOverviewPage() {
  const { user } = useAuth();
  const { items, smartMatches, notifications, requests } = useAppData();

  const myLost = items.filter(
    (i) => i.reporterId === user?.id && i.type === 'lost'
  ).length;
  const myFound = items.filter(
    (i) => i.reporterId === user?.id && i.type === 'found'
  ).length;
  const myRecovered = items.filter(
    (i) => i.reporterId === user?.id && i.status === 'recovered'
  ).length;

  const stats = [
    {
      label: 'My Lost Items',
      value: myLost,
      icon: Search,
      color: 'bg-red-50 text-[#EF4444]',
      to: '/dashboard/my-reports',
    },
    {
      label: 'My Found Items',
      value: myFound,
      icon: FolderPlus,
      color: 'bg-indigo-50 text-[#4F46E5]',
      to: '/dashboard/my-reports',
    },
    {
      label: 'Possible Matches',
      value: smartMatches.length,
      icon: Sparkles,
      color: 'bg-violet-50 text-[#8B5CF6]',
      to: '/dashboard/matches',
    },
    {
      label: 'Items Recovered',
      value: myRecovered + requests.filter((r) => r.status === 'completed').length,
      icon: PackageCheck,
      color: 'bg-emerald-50 text-[#10B981]',
      to: '/dashboard/requests',
    },
  ];

  const recentActivity = [
    ...items.slice(0, 3).map((item) => ({
      id: item.id,
      title: `${item.type === 'lost' ? 'Lost' : 'Found'}: ${item.title}`,
      subtitle: `${item.location} • ${item.category}`,
      time: item.createdAt,
      icon: item.type === 'lost' ? Search : CheckCircle2,
      tint:
        item.type === 'lost'
          ? 'bg-red-50 text-[#EF4444]'
          : 'bg-emerald-50 text-[#10B981]',
    })),
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs"
      >
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-[#4F46E5]">
            <Sparkles className="w-3.5 h-3.5" />
            {user?.department || 'Campus Member'}
          </span>
          <h1 className="mt-2.5 font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
            Welcome back, {user?.fullName?.split(' ')[0] || 'Student'}!
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Here&apos;s a live summary of your campus reports, AI matches, and
            recovery activity.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/dashboard/report/lost"
            className="inline-flex items-center gap-2 rounded-xl bg-[#4F46E5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            Report Lost
          </Link>
          <Link
            to="/dashboard/report/found"
            className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] hover:bg-slate-50 transition-colors"
          >
            <FolderPlus className="w-4 h-4 text-[#10B981]" />
            Report Found
          </Link>
          <Link
            to="/dashboard/messages"
            className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] hover:bg-slate-50 transition-colors"
          >
            <MessageSquare className="w-4 h-4 text-[#8B5CF6]" />
            Messages
          </Link>
        </div>
      </motion.div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
          >
            <Link
              to={stat.to}
              className="saas-card saas-card-hover rounded-2xl p-5 flex items-center justify-between"
            >
              <div>
                <p className="text-xs font-medium text-[#64748B]">{stat.label}</p>
                <p className="mt-1.5 font-display text-3xl font-bold text-[#0F172A]">
                  {stat.value}
                </p>
              </div>
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-2xl ${stat.color}`}
              >
                <stat.icon className="w-5 h-5" />
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Main Grid: Suggested Matches + Notifications & Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Suggested Matches */}
        <div className="lg:col-span-7 saas-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-display text-lg font-bold text-[#0F172A] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#4F46E5]" />
                Suggested Matches
              </h2>
              <p className="text-xs text-[#64748B]">
                High-confidence pairs computed from active campus reports.
              </p>
            </div>
            <Link
              to="/dashboard/matches"
              className="text-xs font-semibold text-[#4F46E5] hover:underline inline-flex items-center gap-1"
            >
              View All
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {smartMatches.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#E2E8F0] p-8 text-center">
              <Sparkles className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="mt-2 text-sm font-medium text-[#0F172A]">
                No pending matches right now
              </p>
              <p className="mt-1 text-xs text-[#64748B]">
                New matches appear automatically as students post reports.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {smartMatches.slice(0, 3).map((match) => (
                <Link
                  key={match.id}
                  to="/dashboard/matches"
                  className="flex items-center justify-between gap-4 rounded-xl border border-[#E2E8F0] p-3.5 hover:border-indigo-200 hover:bg-indigo-50/30 transition-all"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex -space-x-2 shrink-0">
                      <img
                        src={match.lostItem.images[0]}
                        alt={match.lostItem.title}
                        className="h-10 w-10 rounded-xl object-cover ring-2 ring-white"
                      />
                      <img
                        src={match.foundItem.images[0]}
                        alt={match.foundItem.title}
                        className="h-10 w-10 rounded-xl object-cover ring-2 ring-white"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0F172A] truncate">
                        {match.lostItem.title} ↔ {match.foundItem.title}
                      </p>
                      <p className="text-xs text-[#64748B] truncate">
                        {match.lostItem.location} •{' '}
                        {match.attributes.filter((a) => a.matched).length} matching
                        attributes
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-[#10B981]">
                    {match.score}% Match
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Latest Notifications & Recent Activity */}
        <div className="lg:col-span-5 space-y-6">
          <div className="saas-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-bold text-[#0F172A] flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#8B5CF6]" />
                Latest Notifications
              </h2>
              <Link
                to="/dashboard/notifications"
                className="text-xs font-semibold text-[#4F46E5] hover:underline"
              >
                See all
              </Link>
            </div>
            <div className="space-y-3">
              {notifications.slice(0, 3).map((notif) => (
                <Link
                  key={notif.id}
                  to={notif.link || '/dashboard/notifications'}
                  className="block rounded-xl border border-slate-100 bg-[#F8FAFC] p-3 hover:border-indigo-200 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#0F172A]">
                      {notif.title}
                    </p>
                    <span className="text-[10px] text-[#64748B]">
                      {formatTimeAgo(notif.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#64748B] line-clamp-2">
                    {notif.message}
                  </p>
                </Link>
              ))}
            </div>
          </div>

          <div className="saas-card rounded-2xl p-6">
            <h2 className="font-display text-lg font-bold text-[#0F172A] flex items-center gap-2 mb-4">
              <Clock className="w-4 h-4 text-[#4F46E5]" />
              Recent Activity
            </h2>
            <div className="space-y-3">
              {recentActivity.map((act) => (
                <div key={act.id} className="flex items-center gap-3">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${act.tint}`}
                  >
                    <act.icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#0F172A] truncate">
                      {act.title}
                    </p>
                    <p className="text-[11px] text-[#64748B] truncate">
                      {act.subtitle}
                    </p>
                  </div>
                  <span className="text-[10px] text-[#64748B] shrink-0">
                    {formatTimeAgo(act.time)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
