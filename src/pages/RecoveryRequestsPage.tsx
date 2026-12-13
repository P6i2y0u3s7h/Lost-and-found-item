import {
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  HelpCircle,
  MapPin,
  PackageCheck,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';
import { cn, formatDate } from '../lib/utils';
import { getSignedProofUrl } from '../services/storageService';
import type { RecoveryRequest, RecoveryStatus } from '../types';

type TabKey = 'received' | 'sent' | 'approved' | 'rejected' | 'completed';

export function RecoveryRequestsPage() {
  const { user } = useAuth();
  const { requests, updateRecoveryRequestStatus } = useAppData();

  const [activeTab, setActiveTab] = useState<TabKey>('received');
  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    requestId: string;
    nextStatus: RecoveryStatus;
    title: string;
    description: string;
    variant: 'primary' | 'danger' | 'success';
  } | null>(null);

  const filteredRequests = useMemo(() => {
    const uid = user?.id;
    return requests.filter((r) => {
      if (activeTab === 'received') {
        return (
          (r.ownerId === uid || user?.role === 'admin') &&
          (r.status === 'pending' || r.status === 'under_review' || r.status === 'info_requested')
        );
      }
      if (activeTab === 'sent') {
        return r.requesterId === uid;
      }
      if (activeTab === 'approved') {
        return r.status === 'approved' || r.status === 'handover_pending';
      }
      if (activeTab === 'rejected') return r.status === 'rejected';
      if (activeTab === 'completed') return r.status === 'completed';
      return true;
    });
  }, [requests, activeTab, user]);

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'received', label: 'Received Requests' },
    { key: 'sent', label: 'Sent Requests' },
    { key: 'approved', label: 'Approved' },
    { key: 'rejected', label: 'Rejected' },
    { key: 'completed', label: 'Completed' },
  ];

  const triggerConfirm = (
    req: RecoveryRequest,
    nextStatus: RecoveryStatus,
    title: string,
    description: string,
    variant: 'primary' | 'danger' | 'success'
  ) => {
    setConfirmState({
      open: true,
      requestId: req.id,
      nextStatus,
      title,
      description,
      variant,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
          Recovery Requests
        </h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Verify ownership claims, request additional proof, and confirm safe
          campus handoffs.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-[#E2E8F0]">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              'shrink-0 rounded-t-xl px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer',
              activeTab === tab.key
                ? 'border-[#4F46E5] text-[#4F46E5] bg-indigo-50/50'
                : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Request Cards */}
      {filteredRequests.length === 0 ? (
        <div className="saas-card rounded-2xl p-12 text-center">
          <ClipboardCheck className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="mt-3 font-display text-lg font-semibold text-[#0F172A]">
            No requests in this tab
          </h3>
          <p className="mt-1 text-sm text-[#64748B]">
            Recovery requests you send or receive will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredRequests.map((req) => (
            <div
              key={req.id}
              className="saas-card rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
            >
              <div className="flex items-start gap-4 min-w-0 flex-1">
                <img
                  src={req.itemImage}
                  alt={req.itemTitle}
                  className="h-20 w-20 rounded-xl object-cover shrink-0 bg-slate-100"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-base font-bold text-[#0F172A]">
                      {req.itemTitle}
                    </h3>
                    <span
                      className={cn(
                        'rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize',
                        req.status === 'completed' &&
                          'bg-emerald-50 text-[#10B981]',
                        (req.status === 'approved' ||
                          req.status === 'handover_pending') &&
                          'bg-indigo-50 text-[#4F46E5]',
                        req.status === 'rejected' && 'bg-red-50 text-[#EF4444]',
                        (req.status === 'pending' ||
                          req.status === 'under_review' ||
                          req.status === 'info_requested') &&
                          'bg-amber-50 text-[#F59E0B]'
                      )}
                    >
                      {req.status.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-[#64748B]">
                    <span>
                      Requester:{' '}
                      <strong className="text-[#0F172A]">
                        {req.requesterName}
                      </strong>{' '}
                      ({req.requesterDepartment})
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {req.itemLocation}
                    </span>
                    <span>Requested {formatDate(req.createdAt)}</span>
                  </div>

                  <div className="mt-3 rounded-xl border border-slate-100 bg-[#F8FAFC] p-3">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-[#4F46E5] mb-1">
                      <span className="inline-flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Ownership Proof
                      </span>
                      <span className="uppercase">{req.proofStatus}</span>
                    </div>
                    <p className="text-xs text-[#0F172A] leading-relaxed">
                      {req.proofDescription}
                    </p>
                    {req.identifyingCharacteristics && (
                      <p className="mt-1 text-xs text-[#64748B]">
                        <strong className="text-[#0F172A]">Characteristics:</strong>{' '}
                        {req.identifyingCharacteristics}
                      </p>
                    )}
                    {req.proofImageUrl && (
                      <button
                        type="button"
                        onClick={async () => {
                          const url = await getSignedProofUrl(req.proofImageUrl!);
                          if (url) window.open(url, '_blank', 'noopener,noreferrer');
                        }}
                        className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#4F46E5] hover:underline cursor-pointer"
                      >
                        <ExternalLink className="w-3 h-3" />
                        View Private Proof Photo
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {(req.status === 'pending' ||
                  req.status === 'under_review' ||
                  req.status === 'info_requested') &&
                  (req.ownerId === user?.id || user?.role === 'admin') && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        triggerConfirm(
                          req,
                          'approved',
                          'Approve Recovery Request?',
                          `Confirm that ${req.requesterName}'s ownership proof matches "${req.itemTitle}".`,
                          'success'
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#10B981] px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-600 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Accept Request
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        triggerConfirm(
                          req,
                          'info_requested',
                          'Request More Information?',
                          `Ask ${req.requesterName} to provide additional identifying proof.`,
                          'primary'
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 cursor-pointer"
                    >
                      <HelpCircle className="w-3.5 h-3.5 text-[#F59E0B]" />
                      Request More Info
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        triggerConfirm(
                          req,
                          'rejected',
                          'Reject Recovery Request?',
                          `Reject ${req.requesterName}'s claim for "${req.itemTitle}"?`,
                          'danger'
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-[#EF4444] hover:bg-red-100 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Reject
                    </button>
                  </>
                )}

                {(req.status === 'approved' || req.status === 'handover_pending') && (
                  <button
                    type="button"
                    onClick={() =>
                      triggerConfirm(
                        req,
                        'completed',
                        req.requesterId === user?.id
                          ? 'Confirm Item Received?'
                          : 'Mark Item as Handed Over?',
                        `Confirm that "${req.itemTitle}" has been physically returned and recovery is complete.`,
                        'success'
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
                  >
                    <PackageCheck className="w-4 h-4" />
                    {req.requesterId === user?.id
                      ? 'Confirm Item Received'
                      : 'Mark as Handed Over'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {confirmState && (
        <ConfirmDialog
          open={confirmState.open}
          title={confirmState.title}
          description={confirmState.description}
          variant={confirmState.variant}
          confirmLabel="Confirm"
          onCancel={() => setConfirmState(null)}
          onConfirm={() => {
            updateRecoveryRequestStatus(
              confirmState.requestId,
              confirmState.nextStatus
            );
            setConfirmState(null);
          }}
        />
      )}
    </div>
  );
}
