import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  FileText,
  FolderPlus,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  PlusCircle,
  Search,
  Settings,
  Shield,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { cn } from '../lib/utils';
import { Logo } from './Logo';

export function DashboardLayout() {
  const { user, logout } = useAuth();
  const { unreadMessagesCount, unreadNotificationsCount, smartMatches } =
    useAppData();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = [
    { label: 'Overview', to: '/dashboard', icon: LayoutDashboard, end: true },
    { label: 'Browse Items', to: '/dashboard/browse', icon: Search },
    { label: 'Campus Map', to: '/dashboard/campus-map', icon: MapPin },
    { label: 'Report Lost', to: '/dashboard/report/lost', icon: PlusCircle },
    { label: 'Report Found', to: '/dashboard/report/found', icon: FolderPlus },
    {
      label: 'Smart Matches',
      to: '/dashboard/matches',
      icon: Sparkles,
      badge: smartMatches.length > 0 ? smartMatches.length : undefined,
    },
    { label: 'My Reports', to: '/dashboard/my-reports', icon: FileText },
    {
      label: 'Recovery Requests',
      to: '/dashboard/requests',
      icon: ClipboardCheck,
    },
    {
      label: 'Messages',
      to: '/dashboard/messages',
      icon: MessageSquare,
      badge: unreadMessagesCount > 0 ? unreadMessagesCount : undefined,
    },
    {
      label: 'Notifications',
      to: '/dashboard/notifications',
      icon: Bell,
      badge: unreadNotificationsCount > 0 ? unreadNotificationsCount : undefined,
    },
    { label: 'Saved Items', to: '/dashboard/saved', icon: Bookmark },
    { label: 'Profile', to: '/dashboard/profile', icon: User },
    { label: 'Settings', to: '/dashboard/settings', icon: Settings },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const renderSidebarLinks = (isMobile = false) => (
    <div className="flex flex-1 flex-col justify-between overflow-y-auto px-3 py-4">
      <nav className="space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => isMobile && setMobileOpen(false)}
            className={({ isActive }) =>
              cn(
                'group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                isActive
                  ? 'bg-indigo-50 text-[#4F46E5]'
                  : 'text-[#64748B] hover:bg-slate-100/80 hover:text-[#0F172A]'
              )
            }
            title={collapsed && !isMobile ? item.label : undefined}
          >
            <div className="flex items-center gap-3 min-w-0">
              <item.icon className="w-4 h-4 shrink-0" />
              {(!collapsed || isMobile) && (
                <span className="truncate">{item.label}</span>
              )}
            </div>
            {(!collapsed || isMobile) && item.badge !== undefined && (
              <span className="ml-2 rounded-full bg-[#4F46E5] px-2 py-0.5 text-[10px] font-bold text-white">
                {item.badge}
              </span>
            )}
          </NavLink>
        ))}

        {user?.role === 'admin' && (
          <div className="pt-3 mt-3 border-t border-[#E2E8F0]">
            <NavLink
              to="/dashboard/admin"
              onClick={() => isMobile && setMobileOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                  isActive
                    ? 'bg-violet-50 text-[#8B5CF6]'
                    : 'text-[#64748B] hover:bg-slate-100/80 hover:text-[#0F172A]'
                )
              }
            >
              <Shield className="w-4 h-4 shrink-0" />
              {(!collapsed || isMobile) && <span>Admin Panel</span>}
            </NavLink>
          </div>
        )}
      </nav>

      <div className="pt-4 mt-4 border-t border-[#E2E8F0]">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#64748B] hover:bg-red-50 hover:text-[#EF4444] transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-[#0F172A]">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:flex flex-col border-r border-[#E2E8F0] bg-white sticky top-0 h-screen transition-all duration-200 shrink-0',
          collapsed ? 'w-[74px]' : 'w-64'
        )}
      >
        <div className="flex h-16 items-center justify-between px-4 border-b border-[#E2E8F0]">
          {!collapsed ? (
            <Logo size="sm" />
          ) : (
            <Link
              to="/"
              className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#4F46E5] to-[#8B5CF6] text-white font-bold text-sm"
            >
              F
            </Link>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className={cn(
              'rounded-lg p-1.5 text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A] transition-colors cursor-pointer',
              collapsed && 'hidden'
            )}
            aria-label="Collapse sidebar"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>

        {collapsed && (
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            className="mx-auto mt-2 rounded-lg p-1.5 text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A] cursor-pointer"
            aria-label="Expand sidebar"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        )}

        {renderSidebarLinks(false)}
      </aside>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-white shadow-2xl h-full"
            >
              <div className="flex h-16 items-center justify-between px-4 border-b border-[#E2E8F0]">
                <Logo size="sm" />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg p-1.5 text-[#64748B] hover:bg-slate-100"
                  aria-label="Close sidebar"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {renderSidebarLinks(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#E2E8F0] bg-white/85 backdrop-blur-md px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-xl p-2 text-[#0F172A] hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link
              to="/browse"
              className="hidden sm:flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-1.5 text-xs text-[#64748B] hover:border-slate-300 transition-colors"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Quick search campus items...</span>
            </Link>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              to="/dashboard/report/lost"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Report Item
            </Link>

            <Link
              to="/dashboard/notifications"
              className="relative rounded-xl border border-[#E2E8F0] bg-white p-2 text-[#64748B] hover:bg-slate-50 hover:text-[#0F172A] transition-colors"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#EF4444] text-[10px] font-bold text-white">
                  {unreadNotificationsCount}
                </span>
              )}
            </Link>

            <Link
              to="/dashboard/profile"
              className="flex items-center gap-2.5 rounded-xl border border-[#E2E8F0] bg-white pl-1.5 pr-3 py-1 hover:bg-slate-50 transition-colors"
            >
              <img
                src={
                  user?.avatarUrl ||
                  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80'
                }
                alt={user?.fullName || 'Student'}
                className="h-7 w-7 rounded-lg object-cover"
              />
              <div className="hidden md:block text-left leading-tight">
                <p className="text-xs font-semibold text-[#0F172A] truncate max-w-[120px]">
                  {user?.fullName || 'Student'}
                </p>
                <p className="text-[10px] text-[#64748B] capitalize">
                  {user?.role || 'student'}
                </p>
              </div>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
