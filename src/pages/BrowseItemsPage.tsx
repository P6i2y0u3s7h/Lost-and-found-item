import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Filter,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { ItemCard } from '../components/ItemCard';
import { Navbar } from '../components/Navbar';
import { QuickViewModal } from '../components/QuickViewModal';
import { useAppData } from '../context/AppDataContext';
import { cn } from '../lib/utils';
import type { ItemReport } from '../types';

export function BrowseItemsPage({ standalone = false }: { standalone?: boolean }) {
  const { items, categories, locations, savedItemIds, toggleSaveItem, dataLoading, dataError } =
    useAppData();
  const [searchParams, setSearchParams] = useSearchParams();
  const PAGE_SIZE = 9;
  const [page, setPage] = useState(1);

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [typeFilter, setTypeFilter] = useState<'all' | 'lost' | 'found'>(
    (searchParams.get('type') as 'all' | 'lost' | 'found') || 'all'
  );
  const [categoryFilter, setCategoryFilter] = useState(
    searchParams.get('category') || ''
  );
  const [locationFilter, setLocationFilter] = useState(
    searchParams.get('location') || ''
  );
  const [dateFilter, setDateFilter] = useState(searchParams.get('date') || '');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'title'>('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [quickViewItem, setQuickViewItem] = useState<ItemReport | null>(null);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((item) => {
        if (typeFilter !== 'all' && item.type !== typeFilter) return false;
        if (categoryFilter && item.category !== categoryFilter) return false;
        if (locationFilter && item.location !== locationFilter) return false;
        if (dateFilter && item.date !== dateFilter) return false;
        if (q) {
          const hay =
            `${item.title} ${item.description} ${item.brand} ${item.color} ${item.location} ${item.category}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'newest') return b.createdAt.localeCompare(a.createdAt);
        if (sortBy === 'oldest') return a.createdAt.localeCompare(b.createdAt);
        return a.title.localeCompare(b.title);
      });
  }, [
    items,
    query,
    typeFilter,
    categoryFilter,
    locationFilter,
    dateFilter,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedItems = filteredItems.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const clearFilters = () => {
    setQuery('');
    setTypeFilter('all');
    setCategoryFilter('');
    setLocationFilter('');
    setDateFilter('');
    setSortBy('newest');
    setPage(1);
    setSearchParams({});
  };

  const content = (
    <div className={cn(standalone ? 'mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8' : '')}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
            Browse Campus Items
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Explore {filteredItems.length} reported lost and found items across
            campus.
          </p>
        </div>

        {/* View Toggle & Lost/Found Pill Switch */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-xl border border-[#E2E8F0] bg-white p-1">
            {(['all', 'lost', 'found'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors cursor-pointer',
                  typeFilter === t
                    ? 'bg-[#4F46E5] text-white'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                )}
              >
                {t === 'all' ? 'All Items' : t}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-xl border border-[#E2E8F0] bg-white p-1">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={cn(
                'rounded-lg p-1.5 transition-colors cursor-pointer',
                viewMode === 'grid'
                  ? 'bg-indigo-50 text-[#4F46E5]'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              )}
              aria-label="Grid view"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={cn(
                'rounded-lg p-1.5 transition-colors cursor-pointer',
                viewMode === 'list'
                  ? 'bg-indigo-50 text-[#4F46E5]'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              )}
              aria-label="List view"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="mt-6 saas-card rounded-2xl p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4 relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by item name, brand, color..."
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] pl-10 pr-3.5 py-2.5 text-sm focus-ring"
            />
          </div>

          <div className="lg:col-span-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Category filter"
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-sm focus-ring"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              aria-label="Location filter"
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-sm focus-ring"
            >
              <option value="">All Locations</option>
              {locations.map((l) => (
                <option key={l.id} value={l.name}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              aria-label="Date filter"
              className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-sm focus-ring"
            />
          </div>

          <div className="lg:col-span-2 flex gap-2">
            <div className="relative flex-1">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as 'newest' | 'oldest' | 'title')
                }
                aria-label="Sort items"
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] pl-8 pr-2 py-2.5 text-sm focus-ring"
              >
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
                <option value="title">Title A-Z</option>
              </select>
            </div>
            <button
              type="button"
              onClick={clearFilters}
              title="Reset filters"
              aria-label="Reset filters"
              className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2.5 text-[#64748B] hover:bg-slate-50 hover:text-[#0F172A] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Error Banner */}
      {dataError && (
        <div className="mt-6 flex items-center gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{dataError}</span>
        </div>
      )}

      {/* Results */}
      {dataLoading ? (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="saas-card rounded-2xl overflow-hidden animate-pulse"
            >
              <div className="aspect-[4/3] bg-slate-200" />
              <div className="p-4 space-y-3">
                <div className="h-3 w-24 rounded bg-slate-200" />
                <div className="h-4 w-3/4 rounded bg-slate-200" />
                <div className="h-3 w-1/2 rounded bg-slate-200" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="mt-10 saas-card rounded-2xl p-12 text-center">
          <Filter className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="mt-3 font-display text-lg font-semibold text-[#0F172A]">
            No matching items found
          </h3>
          <p className="mt-1 text-sm text-[#64748B]">
            Try adjusting your search keywords or clearing active filters.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#4F46E5] px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          <div
            className={cn(
              'mt-6',
              viewMode === 'grid'
                ? 'grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3'
                : 'space-y-4'
            )}
          >
            {paginatedItems.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                view={viewMode}
                isSaved={savedItemIds.includes(item.id)}
                onToggleSave={toggleSaveItem}
                onQuickView={setQuickViewItem}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-8 flex items-center justify-between border-t border-[#E2E8F0] pt-5">
              <p className="text-xs text-[#64748B]">
                Page <strong className="text-[#0F172A]">{safePage}</strong> of{' '}
                <strong className="text-[#0F172A]">{totalPages}</strong>
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  Prev
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
                >
                  Next
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      <QuickViewModal
        item={quickViewItem}
        onClose={() => setQuickViewItem(null)}
      />
    </div>
  );

  if (standalone) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
        <Navbar />
        <main className="flex-1">{content}</main>
        <Footer />
      </div>
    );
  }

  return content;
}
