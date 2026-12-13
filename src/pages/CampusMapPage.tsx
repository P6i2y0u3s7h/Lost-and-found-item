import { MapPin, Navigation, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppData } from '../context/AppDataContext';
import { cn, formatDate } from '../lib/utils';

export function CampusMapPage() {
  const { locations, items } = useAppData();
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'lost' | 'found'>('all');
  const [selectedLocName, setSelectedLocName] = useState<string>(
    locations[0]?.name || 'Central Library'
  );

  const filteredLocations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return locations.filter((loc) => {
      if (!q) return true;
      return (
        loc.name.toLowerCase().includes(q) ||
        loc.zone.toLowerCase().includes(q)
      );
    });
  }, [locations, searchQuery]);

  const itemsAtLocation = useMemo(() => {
    return items.filter((item) => {
      if (item.location !== selectedLocName) return false;
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      return true;
    });
  }, [items, selectedLocName, typeFilter]);

  const getCountsForLocation = (locName: string) => {
    const locItems = items.filter((i) => i.location === locName);
    return {
      lost: locItems.filter((i) => i.type === 'lost').length,
      found: locItems.filter((i) => i.type === 'found').length,
      total:
        typeFilter === 'all'
          ? locItems.length
          : locItems.filter((i) => i.type === typeFilter).length,
    };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
            Interactive Campus Map
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Explore lost and found hotspots across campus buildings and zones.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-[#E2E8F0] bg-white p-1 self-start">
          {(['all', 'lost', 'found'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={cn(
                'rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors cursor-pointer',
                typeFilter === t
                  ? 'bg-[#4F46E5] text-white'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              )}
            >
              {t === 'all' ? 'All Markers' : `${t} Only`}
            </button>
          ))}
        </div>
      </div>

      {/* Location Search */}
      <div className="saas-card rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search campus building or zone..."
            className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] pl-10 pr-8 py-2 text-sm focus-ring"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A]"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-4 text-xs text-[#64748B]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
            Lost Items
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]" />
            Found Items
          </span>
        </div>
      </div>

      {/* Map + Selected Location Sidebar */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Interactive Campus Map Canvas */}
        <div className="lg:col-span-7 saas-card rounded-2xl p-4 sm:p-6">
          <div className="relative h-[420px] w-full overflow-hidden rounded-2xl border border-[#E2E8F0] bg-gradient-to-br from-slate-50 via-indigo-50/35 to-emerald-50/30">
            {/* Subtle Campus Pathways SVG */}
            <svg
              className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              <path
                d="M 10 50 Q 50 45 90 50"
                stroke="#CBD5E1"
                strokeWidth="0.8"
                strokeDasharray="2 2"
                fill="none"
              />
              <path
                d="M 48 10 Q 50 50 46 90"
                stroke="#CBD5E1"
                strokeWidth="0.8"
                strokeDasharray="2 2"
                fill="none"
              />
              <circle
                cx="48"
                cy="48"
                r="18"
                stroke="#C7D2FE"
                strokeWidth="0.6"
                fill="none"
              />
            </svg>

            <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-lg bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-[#64748B] shadow-xs">
              <Navigation className="w-3 h-3 text-[#4F46E5]" />
              University Campus Map
            </div>

            {filteredLocations.map((loc) => {
              const counts = getCountsForLocation(loc.name);
              const isSelected = selectedLocName === loc.name;
              const x = loc.mapX ?? 50;
              const y = loc.mapY ?? 50;

              return (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => setSelectedLocName(loc.name)}
                  style={{ left: `${x}%`, top: `${y}%` }}
                  className={cn(
                    'absolute -translate-x-1/2 -translate-y-1/2 group flex flex-col items-center cursor-pointer transition-transform',
                    isSelected ? 'z-20 scale-110' : 'z-10 hover:scale-105'
                  )}
                >
                  <div
                    className={cn(
                      'flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-md border transition-colors',
                      isSelected
                        ? 'bg-[#4F46E5] text-white border-indigo-700'
                        : 'bg-white text-[#0F172A] border-[#E2E8F0] hover:border-indigo-300'
                    )}
                  >
                    <MapPin className="w-3 h-3 shrink-0" />
                    <span className="max-w-[96px] truncate">{loc.name}</span>
                    {counts.total > 0 && (
                      <span
                        className={cn(
                          'ml-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold',
                          isSelected
                            ? 'bg-white text-[#4F46E5]'
                            : counts.lost > counts.found
                              ? 'bg-red-500 text-white'
                              : 'bg-[#10B981] text-white'
                        )}
                      >
                        {counts.total}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Location Items */}
        <div className="lg:col-span-5 saas-card rounded-2xl p-5 flex flex-col">
          <div className="border-b border-slate-100 pb-3">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#4F46E5]">
              Selected Campus Zone
            </span>
            <h2 className="mt-0.5 font-display text-lg font-bold text-[#0F172A]">
              {selectedLocName}
            </h2>
            <p className="text-xs text-[#64748B]">
              {itemsAtLocation.length} reported item(s) matching current filter
            </p>
          </div>

          <div className="mt-4 flex-1 space-y-3 overflow-y-auto max-h-[340px] pr-1">
            {itemsAtLocation.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#E2E8F0] p-8 text-center text-xs text-[#64748B]">
                No items reported at {selectedLocName} for this filter.
              </div>
            ) : (
              itemsAtLocation.map((item) => (
                <Link
                  key={item.id}
                  to={`/items/${item.id}`}
                  className="flex items-center gap-3 rounded-xl border border-[#E2E8F0] p-3 hover:border-indigo-200 hover:bg-indigo-50/30 transition-colors"
                >
                  <img
                    src={item.images[0]}
                    alt={item.title}
                    className="h-12 w-12 rounded-lg object-cover shrink-0 bg-slate-100"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          'rounded-full px-2 py-0.5 text-[10px] font-bold uppercase text-white',
                          item.type === 'lost' ? 'bg-red-500' : 'bg-[#10B981]'
                        )}
                      >
                        {item.type}
                      </span>
                      <span className="text-[11px] text-[#64748B]">
                        {formatDate(item.date)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-[#0F172A] truncate">
                      {item.title}
                    </p>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
