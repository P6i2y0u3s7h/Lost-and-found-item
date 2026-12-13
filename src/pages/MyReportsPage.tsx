import { CheckCircle2, Eye, FileText, Pencil, PlusCircle, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { cn, formatDate } from '../lib/utils';
import type { ItemReport } from '../types';

export function MyReportsPage() {
  const { user } = useAuth();
  const { items, categories, locations, updateItemStatus, updateItemReport, deleteItemReport } = useAppData();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<ItemReport | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editDescription, setEditDescription] = useState('');

  const openEdit = (item: ItemReport) => {
    setEditingItem(item);
    setEditTitle(item.title);
    setEditCategory(item.category);
    setEditLocation(item.location);
    setEditDescription(item.description);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    await updateItemReport(editingItem.id, editingItem.type, {
      title: editTitle.trim(),
      category: editCategory,
      location: editLocation,
      description: editDescription.trim(),
    });
    setEditingItem(null);
  };

  const myItems = items.filter((i) => i.reporterId === user?.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
            My Reports
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Manage the lost and found items you have posted on campus.
          </p>
        </div>

        <Link
          to="/dashboard/report/lost"
          className="inline-flex items-center gap-2 self-start rounded-xl bg-[#4F46E5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <PlusCircle className="w-4 h-4" />
          New Report
        </Link>
      </div>

      {myItems.length === 0 ? (
        <div className="saas-card rounded-2xl p-12 text-center">
          <FileText className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="mt-3 font-display text-lg font-semibold text-[#0F172A]">
            No reports yet
          </h3>
          <p className="mt-1 text-sm text-[#64748B]">
            When you report a lost or found item, you can track and manage it
            here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {myItems.map((item) => (
            <div
              key={item.id}
              className="saas-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4 min-w-0">
                <img
                  src={item.images[0]}
                  alt={item.title}
                  className="h-16 w-16 rounded-xl object-cover shrink-0 bg-slate-100"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        'rounded-full px-2 py-0.5 text-[10px] font-bold uppercase text-white',
                        item.type === 'lost' ? 'bg-red-500' : 'bg-[#10B981]'
                      )}
                    >
                      {item.type}
                    </span>
                    <span className="text-xs font-medium text-[#4F46E5]">
                      {item.category}
                    </span>
                  </div>
                  <h3 className="mt-1 font-display text-base font-semibold text-[#0F172A] truncate">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#64748B]">
                    {item.location} • {formatDate(item.date)} •{' '}
                    <span className="capitalize font-medium text-[#0F172A]">
                      {item.status}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to={`/items/${item.id}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs font-semibold text-[#0F172A] hover:bg-slate-50"
                >
                  <Eye className="w-3.5 h-3.5" />
                  View
                </Link>
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5 text-[#4F46E5]" />
                  Edit
                </button>
                {item.status !== 'recovered' && (
                  <button
                    type="button"
                    onClick={() => updateItemStatus(item.id, 'recovered')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-[#10B981] hover:bg-emerald-100 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Mark Recovered
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setDeleteId(item.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-[#EF4444] hover:bg-red-100 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete Report?"
        description="This action will permanently remove your listing from the campus feed."
        variant="danger"
        confirmLabel="Delete"
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) deleteItemReport(deleteId);
          setDeleteId(null);
        }}
      />

      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-[#E2E8F0]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-[#0F172A]">
                Edit Report
              </h3>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="rounded-lg p-1 text-[#64748B] hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A]">
                  Item Title
                </label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-sm focus-ring"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A]">
                    Category
                  </label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-sm focus-ring"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A]">
                    Location
                  </label>
                  <select
                    value={editLocation}
                    onChange={(e) => setEditLocation(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-sm focus-ring"
                  >
                    {locations.map((l) => (
                      <option key={l.id} value={l.name}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A]">
                  Description
                </label>
                <textarea
                  rows={3}
                  required
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E2E8F0] p-3 text-sm focus-ring"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="rounded-xl border border-[#E2E8F0] px-4 py-2 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#4F46E5] px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
