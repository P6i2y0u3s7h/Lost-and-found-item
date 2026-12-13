import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  FileSearch,
  MapPin,
  PackageCheck,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { ItemCard } from '../components/ItemCard';
import { Navbar } from '../components/Navbar';
import { QuickViewModal } from '../components/QuickViewModal';
import { useAppData } from '../context/AppDataContext';
import type { ItemReport } from '../types';

function AnimatedStatNumber({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let frame = 0;
    const totalFrames = 36;
    const timer = setInterval(() => {
      frame += 1;
      const progress = Math.min(1, frame / totalFrames);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (frame >= totalFrames) clearInterval(timer);
    }, 24);
    return () => clearInterval(timer);
  }, [target]);

  return (
    <span>
      {value.toLocaleString()}
      {suffix}
    </span>
  );
}

export function LandingPage() {
  const { items, categories, locations, savedItemIds, toggleSaveItem, allUsers } =
    useAppData();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [quickViewItem, setQuickViewItem] = useState<ItemReport | null>(null);

  const recentItems = items.slice(0, 6);
  const foundCount = items.filter((i) => i.type === 'found').length + 142;
  const recoveredCount = items.filter((i) => i.status === 'recovered').length + 254;
  const totalReports = items.length + 380;
  const activeStudents = allUsers.length + 516;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (category) params.set('category', category);
    if (locationFilter) params.set('location', locationFilter);
    if (dateFilter) params.set('date', dateFilter);
    if (typeFilter) params.set('type', typeFilter);
    navigate(`/browse?${params.toString()}`);
  };

  const howItWorks = [
    {
      step: '01',
      title: 'Report an Item',
      description:
        'Submit a lost or found item in under 60 seconds with photos, campus zone, and identifying details.',
      icon: ClipboardList,
      color: 'bg-indigo-50 text-[#4F46E5]',
    },
    {
      step: '02',
      title: 'Discover Matches',
      description:
        'Our AI Smart Matching engine compares category, color, location, and timing to surface likely pairs.',
      icon: Sparkles,
      color: 'bg-violet-50 text-[#8B5CF6]',
    },
    {
      step: '03',
      title: 'Verify Ownership',
      description:
        'Claimants submit private proof details while sensitive info stays hidden until verified.',
      icon: ShieldCheck,
      color: 'bg-emerald-50 text-[#10B981]',
    },
    {
      step: '04',
      title: 'Recover Your Item',
      description:
        'Coordinate a safe handoff via real-time encrypted campus chat or the Student Union desk.',
      icon: PackageCheck,
      color: 'bg-amber-50 text-[#F59E0B]',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-16 sm:pt-16 sm:pb-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-indigo-100/70 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-32 -left-24 h-80 w-80 rounded-full bg-violet-100/60 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Left Copy */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-6"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-indigo-50/80 px-3.5 py-1.5 text-xs font-semibold text-[#4F46E5]">
                <Sparkles className="w-3.5 h-3.5" />
                AI-Powered Campus Recovery Network
              </div>

              <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-[#0F172A] sm:text-5xl lg:text-[3.4rem] lg:leading-[1.08]">
                Lost Something?{' '}
                <span className="bg-gradient-to-r from-[#4F46E5] to-[#8B5CF6] bg-clip-text text-transparent">
                  Let&apos;s Find It.
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-base sm:text-lg text-[#64748B] leading-relaxed">
                A smarter way to reconnect students with their lost belongings.
                Report, discover, and recover items across your campus.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/report/lost"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#4F46E5] px-6 py-3.5 text-sm font-semibold text-white shadow-sm shadow-indigo-500/25 hover:bg-indigo-700 transition-all"
                >
                  Report Lost Item
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/browse?type=found"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-6 py-3.5 text-sm font-semibold text-[#0F172A] shadow-xs hover:bg-slate-50 transition-all"
                >
                  Browse Found Items
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-6 text-xs font-medium text-[#64748B]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                  Verified University Students
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#4F46E5]" />
                  Private Ownership Proof
                </span>
              </div>
            </motion.div>

            {/* Right Illustration & Floating Info Cards */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="lg:col-span-6 relative"
            >
              <div className="relative mx-auto max-w-lg">
                {/* Main SaaS Showcase Card */}
                <div className="saas-card rounded-3xl p-5 sm:p-6 bg-white/95">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-[#4F46E5]">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#0F172A]">
                          Smart Match Detected
                        </p>
                        <p className="text-[11px] text-[#64748B]">
                          Central Library • 3rd Floor
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-[#10B981]">
                      94% Match
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-2xl border border-[#E2E8F0] p-3 bg-[#F8FAFC]">
                      <span className="inline-block rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-semibold text-red-700">
                        Lost Report
                      </span>
                      <div className="mt-2 aspect-[4/3] overflow-hidden rounded-xl bg-white">
                        <img
                          src="https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=500&q=80"
                          alt="Lost AirPods Pro"
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <p className="mt-2 text-xs font-semibold text-[#0F172A] truncate">
                        Apple AirPods Pro
                      </p>
                      <p className="text-[11px] text-[#64748B]">White • Study Pods</p>
                    </div>

                    <div className="rounded-2xl border border-indigo-200 p-3 bg-indigo-50/30">
                      <span className="inline-block rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                        Found Report
                      </span>
                      <div className="mt-2 aspect-[4/3] overflow-hidden rounded-xl bg-white">
                        <img
                          src="https://images.unsplash.com/photo-1588423771073-b8903fbb85b5?auto=format&fit=crop&w=500&q=80"
                          alt="Found Wireless Earbuds"
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <p className="mt-2 text-xs font-semibold text-[#0F172A] truncate">
                        Wireless Earbuds Case
                      </p>
                      <p className="text-[11px] text-[#64748B]">White • West Wing</p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs">
                    <span className="text-[#64748B] flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#4F46E5]" />
                      Same Campus Zone &amp; Date
                    </span>
                    <Link
                      to="/dashboard/matches"
                      className="font-semibold text-[#4F46E5] hover:underline"
                    >
                      Verify Match →
                    </Link>
                  </div>
                </div>

                {/* Floating Card 1: 250+ Items Recovered */}
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                  className="hidden sm:flex absolute -left-8 top-8 items-center gap-3 rounded-2xl border border-[#E2E8F0] bg-white px-4 py-3 shadow-lg"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-[#10B981]">
                    <PackageCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-display text-sm font-bold text-[#0F172A]">
                      250+ Items Recovered
                    </p>
                    <p className="text-[11px] text-[#64748B]">This semester</p>
                  </div>
                </motion.div>

                {/* Floating Card 2: 98% Successful Matches */}
                <motion.div
                  animate={{ y: [0, 6, 0] }}
                  transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="hidden sm:flex absolute -right-6 bottom-20 items-center gap-3 rounded-2xl border border-[#E2E8F0] bg-white px-4 py-3 shadow-lg"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-[#4F46E5]">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-display text-sm font-bold text-[#0F172A]">
                      98% Successful Matches
                    </p>
                    <p className="text-[11px] text-[#64748B]">AI attribute scoring</p>
                  </div>
                </motion.div>

                {/* Floating Card 3: 500+ Active Students */}
                <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-5 sm:left-10 flex items-center gap-3 rounded-2xl border border-[#E2E8F0] bg-white px-4 py-2.5 shadow-md">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-50 text-[#8B5CF6]">
                    <Users className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-display text-xs font-bold text-[#0F172A]">
                      500+ Active Students
                    </p>
                    <p className="text-[11px] text-[#64748B]">Across 9 campus zones</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Search Section */}
      <section className="relative z-10 -mt-4 pb-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <form
            onSubmit={handleSearch}
            className="saas-card rounded-2xl p-4 sm:p-5 bg-white"
          >
            <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
              <div className="md:col-span-4 relative">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search for lost or found items..."
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] pl-10 pr-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#64748B] focus-ring"
                />
              </div>

              <div className="md:col-span-2">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  aria-label="Filter by category"
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-sm text-[#0F172A] focus-ring"
                >
                  <option value="">All Categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <select
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                  aria-label="Filter by campus location"
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-sm text-[#0F172A] focus-ring"
                >
                  <option value="">All Locations</option>
                  {locations.map((l) => (
                    <option key={l.id} value={l.name}>
                      {l.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <input
                  type="date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  aria-label="Filter by date"
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-sm text-[#0F172A] focus-ring"
                />
              </div>

              <div className="md:col-span-2 flex gap-2">
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  aria-label="Lost or Found"
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-2.5 text-sm text-[#0F172A] focus-ring"
                >
                  <option value="">Lost / Found</option>
                  <option value="lost">Lost</option>
                  <option value="found">Found</option>
                </select>
                <button
                  type="submit"
                  className="shrink-0 rounded-xl bg-[#4F46E5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors cursor-pointer"
                >
                  Search
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="py-10 border-y border-[#E2E8F0] bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
            {[
              {
                label: 'Total Reports',
                value: totalReports,
                suffix: '+',
                icon: FileSearch,
                tint: 'text-[#4F46E5] bg-indigo-50',
              },
              {
                label: 'Items Found',
                value: foundCount,
                suffix: '+',
                icon: Search,
                tint: 'text-[#8B5CF6] bg-violet-50',
              },
              {
                label: 'Items Recovered',
                value: recoveredCount,
                suffix: '+',
                icon: PackageCheck,
                tint: 'text-[#10B981] bg-emerald-50',
              },
              {
                label: 'Active Students',
                value: activeStudents,
                suffix: '+',
                icon: Users,
                tint: 'text-[#F59E0B] bg-amber-50',
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-[#F8FAFC]/60 p-4 sm:p-5"
              >
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${stat.tint}`}
                >
                  <stat.icon className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
                    <AnimatedStatNumber target={stat.value} suffix={stat.suffix} />
                  </p>
                  <p className="text-xs sm:text-sm font-medium text-[#64748B]">
                    {stat.label}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#4F46E5]">
              Simple &amp; Secure Process
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#0F172A] sm:text-4xl">
              How FindIt Works
            </h2>
            <p className="mt-3 text-base text-[#64748B]">
              From reporting a misplaced item to verified campus handoff in four
              streamlined steps.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {howItWorks.map((item, idx) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.08 }}
                className="saas-card saas-card-hover rounded-2xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.color}`}
                    >
                      <item.icon className="w-5 h-5" />
                    </div>
                    <span className="font-display text-xs font-bold text-slate-300">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-lg font-semibold text-[#0F172A]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#64748B] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Recently Reported Items */}
      <section className="py-16 bg-white border-t border-[#E2E8F0]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#4F46E5]">
                Live Campus Feed
              </span>
              <h2 className="mt-1.5 font-display text-3xl font-bold text-[#0F172A]">
                Recently Reported Items
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#64748B]">
                Browse the latest lost and found reports posted by verified
                students.
              </p>
            </div>
            <Link
              to="/browse"
              className="inline-flex items-center gap-2 self-start sm:self-auto rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] hover:bg-slate-50 transition-colors"
            >
              View All Items
              <ArrowRight className="w-4 h-4 text-[#4F46E5]" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recentItems.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                isSaved={savedItemIds.includes(item.id)}
                onToggleSave={toggleSaveItem}
                onQuickView={setQuickViewItem}
              />
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#4F46E5] to-[#7C3AED] px-6 py-12 sm:px-12 sm:py-16 text-center text-white shadow-xl">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-white/10 blur-2xl"
            />
            <h2 className="relative font-display text-2xl sm:text-4xl font-bold tracking-tight">
              Your Lost Item Could Be Someone&apos;s Found Item.
            </h2>
            <p className="relative mx-auto mt-4 max-w-xl text-sm sm:text-base text-indigo-100 leading-relaxed">
              Join your campus community and help reunite people with their
              belongings.
            </p>
            <div className="relative mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-[#4F46E5] shadow-sm hover:bg-indigo-50 transition-colors"
              >
                Get Started
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/browse"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
              >
                Explore Listings
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />

      <QuickViewModal
        item={quickViewItem}
        onClose={() => setQuickViewItem(null)}
      />
    </div>
  );
}
