import {
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Flag,
  MapPin,
  Megaphone,
  PackageCheck,
  Plus,
  Search,
  Shield,
  Tag,
  Trash2,
  Users,
  XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useAppData } from '../context/AppDataContext';
import { cn, formatDate } from '../lib/utils';

type AdminTab =
  | 'overview'
  | 'reports'
  | 'students'
  | 'verification'
  | 'categories'
  | 'locations'
  | 'complaints'
  | 'announcements';

export function AdminDashboardPage() {
  const {
    allUsers,
    items,
    requests,
    categories,
    locations,
    complaints,
    announcements,
    updateItemStatus,
    deleteItemReport,
    updateRecoveryRequestStatus,
    addCategory,
    removeCategory,
    addLocation,
    removeLocation,
    updateComplaintStatus,
    createAnnouncement,
  } = useAppData();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [newCategory, setNewCategory] = useState('');
  const [newLocationName, setNewLocationName] = useState('');
  const [newLocationZone, setNewLocationZone] = useState('');
  const [annTitle, setAnnTitle] = useState('');
  const [annMsg, setAnnMsg] = useState('');
  const [annPriority, setAnnPriority] = useState<'normal' | 'important'>('normal');

  const lostCount = items.filter((i) => i.type === 'lost').length;
  const foundCount = items.filter((i) => i.type === 'found').length;
  const recoveredCount = items.filter((i) => i.status === 'recovered').length;
  const pendingRequests = requests.filter(
    (r) => r.status === 'pending' || r.status === 'info_requested'
  ).length;

  const categoryBreakdown = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const cat of categories) counts[cat.name] = 0;
    for (const item of items) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    const max = Math.max(1, ...Object.values(counts));
    return Object.entries(counts).map(([name, count]) => ({
      name,
      count,
      pct: Math.round((count / max) * 100),
    }));
  }, [categories, items]);

  const stats = [
    { label: 'Total Students', value: allUsers.length, icon: Users, tint: 'bg-indigo-50 text-[#4F46E5]' },
    { label: 'Total Reports', value: items.length, icon: FileText, tint: 'bg-violet-50 text-[#8B5CF6]' },
    { label: 'Lost Items', value: lostCount, icon: Search, tint: 'bg-red-50 text-[#EF4444]' },
    { label: 'Found Items', value: foundCount, icon: CheckCircle2, tint: 'bg-emerald-50 text-[#10B981]' },
    { label: 'Recovered Items', value: recoveredCount, icon: PackageCheck, tint: 'bg-emerald-50 text-[#10B981]' },
    { label: 'Pending Requests', value: pendingRequests, icon: ClipboardCheck, tint: 'bg-amber-50 text-[#F59E0B]' },
  ];

  const tabs: { key: AdminTab; label: string; icon: typeof Shield }[] = [
    { key: 'overview', label: 'Analytics', icon: BarChart3 },
    { key: 'reports', label: 'Reports', icon: FileText },
    { key: 'students', label: 'Students', icon: Users },
    { key: 'verification', label: 'Verification', icon: ClipboardCheck },
    { key: 'categories', label: 'Categories', icon: Tag },
    { key: 'locations', label: 'Locations', icon: MapPin },
    { key: 'complaints', label: 'Complaints', icon: Flag },
    { key: 'announcements', label: 'Announcements', icon: Megaphone },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-[#8B5CF6]">
            <Shield className="w-3.5 h-3.5" />
            Campus Administration
          </span>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
            Admin Control Center
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Monitor campus recovery metrics, verify claims, and manage taxonomy.
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {stats.map((s) => (
          <div key={s.label} className="saas-card rounded-2xl p-4">
            <div className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${s.tint}`}>
              <s.icon className="w-4 h-4" />
            </div>
            <p className="mt-3 font-display text-2xl font-bold text-[#0F172A]">
              {s.value}
            </p>
            <p className="text-xs text-[#64748B]">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Tab Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-[#E2E8F0]">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={cn(
              'inline-flex shrink-0 items-center gap-1.5 rounded-t-xl px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer',
              tab === t.key
                ? 'border-[#4F46E5] text-[#4F46E5] bg-indigo-50/50'
                : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
            )}
          >
            <t.icon className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 saas-card rounded-2xl p-6">
            <h2 className="font-display text-lg font-bold text-[#0F172A]">
              Reports by Category
            </h2>
            <p className="text-xs text-[#64748B] mb-5">
              Distribution of active and recovered items across campus categories.
            </p>
            <div className="space-y-3.5">
              {categoryBreakdown.map((row) => (
                <div key={row.name}>
                  <div className="flex justify-between text-xs font-medium mb-1">
                    <span className="text-[#0F172A]">{row.name}</span>
                    <span className="text-[#64748B]">{row.count} items</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#4F46E5] to-[#8B5CF6]"
                      style={{ width: `${row.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 saas-card rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-[#0F172A]">
                Recovery Health
              </h2>
              <p className="text-xs text-[#64748B] mb-6">
                Lost vs. Found &amp; Recovered ratio across campus.
              </p>

              <div className="space-y-4">
                <div className="rounded-xl bg-[#F8FAFC] p-4 border border-slate-100">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-[#0F172A]">Recovery Completion Rate</span>
                    <span className="text-[#10B981]">
                      {items.length
                        ? Math.round((recoveredCount / items.length) * 100)
                        : 0}
                      %
                    </span>
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#10B981]"
                      style={{
                        width: `${
                          items.length
                            ? Math.round((recoveredCount / items.length) * 100)
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>

                <div className="rounded-xl bg-[#F8FAFC] p-4 border border-slate-100">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-[#0F172A]">Open Complaints</span>
                    <span className="text-[#F59E0B]">
                      {complaints.filter((c) => c.status === 'open').length}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#64748B]">
                    Review flagged listings in the Complaints tab.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'reports' && (
        <div className="saas-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs font-semibold text-[#64748B]">
                <tr>
                  <th className="px-4 py-3">Item</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-medium text-[#0F172A]">
                      {item.title}
                    </td>
                    <td className="px-4 py-3 capitalize">
                      <span
                        className={cn(
                          'rounded-full px-2 py-0.5 text-[11px] font-semibold text-white',
                          item.type === 'lost' ? 'bg-red-500' : 'bg-[#10B981]'
                        )}
                      >
                        {item.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#64748B]">{item.location}</td>
                    <td className="px-4 py-3 capitalize text-[#0F172A]">
                      {item.status}
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      {item.status !== 'recovered' && (
                        <button
                          type="button"
                          onClick={() => updateItemStatus(item.id, 'recovered')}
                          className="text-xs font-semibold text-[#10B981] hover:underline cursor-pointer"
                        >
                          Mark Recovered
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => deleteItemReport(item.id)}
                        className="text-xs font-semibold text-[#EF4444] hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'students' && (
        <div className="saas-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs font-semibold text-[#64748B]">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Student ID</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allUsers.map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3 flex items-center gap-3">
                      <img
                        src={u.avatarUrl}
                        alt={u.fullName}
                        className="h-8 w-8 rounded-full object-cover"
                      />
                      <div>
                        <p className="font-semibold text-[#0F172A]">{u.fullName}</p>
                        <p className="text-xs text-[#64748B]">{u.email}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs font-mono text-[#64748B]">
                      {u.studentId}
                    </td>
                    <td className="px-4 py-3 text-[#64748B]">{u.department}</td>
                    <td className="px-4 py-3 capitalize font-medium text-[#4F46E5]">
                      {u.role}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'verification' && (
        <div className="space-y-3">
          {requests.map((req) => (
            <div
              key={req.id}
              className="saas-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <p className="font-display text-sm font-bold text-[#0F172A]">
                  {req.itemTitle} — Claim by {req.requesterName}
                </p>
                <p className="mt-1 text-xs text-[#64748B]">
                  Proof: {req.proofDescription}
                </p>
                <p className="mt-1 text-[11px] text-[#64748B]">
                  Status: <strong className="uppercase">{req.status}</strong> •{' '}
                  {formatDate(req.createdAt)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {req.status !== 'completed' && (
                  <button
                    type="button"
                    onClick={() => updateRecoveryRequestStatus(req.id, 'completed')}
                    className="rounded-xl bg-[#10B981] px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-600 cursor-pointer"
                  >
                    Verify &amp; Complete
                  </button>
                )}
                {req.status === 'pending' && (
                  <button
                    type="button"
                    onClick={() => updateRecoveryRequestStatus(req.id, 'rejected')}
                    className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-[#EF4444] cursor-pointer"
                  >
                    Reject
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'categories' && (
        <div className="saas-card rounded-2xl p-6 space-y-5 max-w-2xl">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addCategory(newCategory);
              setNewCategory('');
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="New category name..."
              className="flex-1 rounded-xl border border-[#E2E8F0] px-3.5 py-2 text-sm focus-ring"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Category
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm"
              >
                <span className="font-medium text-[#0F172A]">{cat.name}</span>
                <button
                  type="button"
                  onClick={() => removeCategory(cat.id)}
                  className="text-[#64748B] hover:text-[#EF4444] cursor-pointer"
                  aria-label={`Remove ${cat.name}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'locations' && (
        <div className="saas-card rounded-2xl p-6 space-y-5 max-w-2xl">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addLocation(newLocationName, newLocationZone);
              setNewLocationName('');
              setNewLocationZone('');
            }}
            className="grid grid-cols-1 sm:grid-cols-3 gap-2"
          >
            <input
              type="text"
              value={newLocationName}
              onChange={(e) => setNewLocationName(e.target.value)}
              placeholder="Building / Location name"
              className="rounded-xl border border-[#E2E8F0] px-3.5 py-2 text-sm focus-ring"
            />
            <input
              type="text"
              value={newLocationZone}
              onChange={(e) => setNewLocationZone(e.target.value)}
              placeholder="Campus zone (e.g., North)"
              className="rounded-xl border border-[#E2E8F0] px-3.5 py-2 text-sm focus-ring"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#4F46E5] px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Location
            </button>
          </form>

          <div className="space-y-2">
            {locations.map((loc) => (
              <div
                key={loc.id}
                className="flex items-center justify-between rounded-xl border border-[#E2E8F0] px-4 py-2.5 text-sm"
              >
                <div>
                  <span className="font-medium text-[#0F172A]">{loc.name}</span>
                  <span className="ml-2 text-xs text-[#64748B]">({loc.zone})</span>
                </div>
                <button
                  type="button"
                  onClick={() => removeLocation(loc.id)}
                  className="text-[#64748B] hover:text-[#EF4444] cursor-pointer"
                  aria-label={`Remove ${loc.name}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'complaints' && (
        <div className="space-y-3">
          {complaints.length === 0 ? (
            <div className="saas-card rounded-2xl p-10 text-center text-sm text-[#64748B]">
              No user complaints to review.
            </div>
          ) : (
            complaints.map((c) => (
              <div
                key={c.id}
                className="saas-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-[#0F172A]">
                      {c.itemTitle}
                    </span>
                    <span
                      className={cn(
                        'rounded-full px-2 py-0.5 text-[10px] font-bold uppercase',
                        c.status === 'open'
                          ? 'bg-amber-50 text-[#F59E0B]'
                          : 'bg-emerald-50 text-[#10B981]'
                      )}
                    >
                      {c.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-[#4F46E5]">
                    {c.reason} • Reported by {c.reporterName}
                  </p>
                  <p className="mt-1 text-xs text-[#64748B]">{c.details}</p>
                </div>

                {c.status === 'open' && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateComplaintStatus(c.id, 'resolved')}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#10B981] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Resolve
                    </button>
                    <button
                      type="button"
                      onClick={() => updateComplaintStatus(c.id, 'dismissed')}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#E2E8F0] px-3 py-1.5 text-xs font-semibold text-[#64748B] cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Dismiss
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'announcements' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await createAnnouncement(annTitle, annMsg, annPriority);
              setAnnTitle('');
              setAnnMsg('');
            }}
            className="lg:col-span-5 saas-card rounded-2xl p-6 space-y-4 self-start"
          >
            <h3 className="font-display text-base font-bold text-[#0F172A]">
              Publish Campus Announcement
            </h3>
            <input
              type="text"
              required
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="Announcement title..."
              className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus-ring"
            />
            <textarea
              required
              rows={3}
              value={annMsg}
              onChange={(e) => setAnnMsg(e.target.value)}
              placeholder="Message for all campus students..."
              className="w-full rounded-xl border border-[#E2E8F0] p-3 text-sm focus-ring"
            />
            <select
              value={annPriority}
              onChange={(e) =>
                setAnnPriority(e.target.value as 'normal' | 'important')
              }
              className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus-ring"
            >
              <option value="normal">Normal Priority</option>
              <option value="important">Important Alert</option>
            </select>
            <button
              type="submit"
              className="w-full rounded-xl bg-[#4F46E5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              Publish Announcement
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {announcements.map((a) => (
              <div key={a.id} className="saas-card rounded-2xl p-4">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-display text-sm font-bold text-[#0F172A]">
                    {a.title}
                  </h4>
                  <span
                    className={cn(
                      'rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase',
                      a.priority === 'important'
                        ? 'bg-red-50 text-[#EF4444]'
                        : 'bg-indigo-50 text-[#4F46E5]'
                    )}
                  >
                    {a.priority}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-[#64748B] leading-relaxed">
                  {a.message}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
