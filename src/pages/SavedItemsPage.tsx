import { Bookmark } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ItemCard } from '../components/ItemCard';
import { QuickViewModal } from '../components/QuickViewModal';
import { useAppData } from '../context/AppDataContext';
import type { ItemReport } from '../types';

export function SavedItemsPage() {
  const { items, savedItemIds, toggleSaveItem } = useAppData();
  const [quickViewItem, setQuickViewItem] = useState<ItemReport | null>(null);

  const savedItems = items.filter((item) => savedItemIds.includes(item.id));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
          Saved Items
        </h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Items you bookmarked to monitor for updates or ownership verification.
        </p>
      </div>

      {savedItems.length === 0 ? (
        <div className="saas-card rounded-2xl p-12 text-center">
          <Bookmark className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="mt-3 font-display text-lg font-semibold text-[#0F172A]">
            No saved items
          </h3>
          <p className="mt-1 text-sm text-[#64748B]">
            Click the bookmark icon on any listing to save it here.
          </p>
          <Link
            to="/dashboard/browse"
            className="mt-5 inline-flex rounded-xl bg-[#4F46E5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Browse Items
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {savedItems.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              isSaved
              onToggleSave={toggleSaveItem}
              onQuickView={setQuickViewItem}
            />
          ))}
        </div>
      )}

      <QuickViewModal
        item={quickViewItem}
        onClose={() => setQuickViewItem(null)}
      />
    </div>
  );
}
