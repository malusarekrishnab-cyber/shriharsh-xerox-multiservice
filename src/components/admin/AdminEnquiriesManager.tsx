import {
  CheckCircle2,
  ClipboardList,
  Clock,
  ExternalLink,
  Inbox,
  Loader2,
  Mail,
  Search,
  Trash2,
} from 'lucide-react';
import {useMemo, useState} from 'react';
import {useSiteData} from '../../context/SiteDataContext';
import {
  deleteEnquiry,
  deleteNewsletterSubscriber,
  updateEnquiryStatus,
  updateFormSubmissionStatus,
  upsertServiceTracking,
} from '../../services/firestoreService';
import {EnquiryStatus, EnquirySubmission, ServiceStatusStage} from '../../types';
import {AdminToast, ConfirmDeleteModal} from './AdminShared';

export function AdminEnquiriesManager() {
  const {enquiries, formSubmissions, subscribers} = useSiteData();
  const [activeTab, setActiveTab] = useState<'enquiries' | 'submissions' | 'newsletter'>(
    'enquiries'
  );
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | EnquiryStatus>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{
    type: 'enquiry' | 'subscriber';
    id: string;
    label: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<{msg: string; type: 'success' | 'error'}>({
    msg: '',
    type: 'success',
  });

  const pendingCount =
    enquiries.filter((e) => (e.status ?? 'pending') === 'pending').length +
    formSubmissions.filter((s) => (s.status ?? 'pending') === 'pending').length;
  const inProgressCount =
    enquiries.filter((e) => e.status === 'in-progress').length +
    formSubmissions.filter((s) => s.status === 'in-progress').length;
  const completedCount =
    enquiries.filter((e) => e.status === 'completed').length +
    formSubmissions.filter((s) => s.status === 'completed').length;

  const filteredEnquiries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enquiries.filter((item) => {
      const st = item.status ?? 'pending';
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      if (!q) return true;
      return `${item.name} ${item.phone} ${item.village} ${item.serviceName} ${item.referenceNumber || ''} ${item.message}`
        .toLowerCase()
        .includes(q);
    });
  }, [enquiries, search, statusFilter]);

  const filteredSubmissions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return formSubmissions.filter((item) => {
      const st = item.status ?? 'pending';
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      if (!q) return true;
      return `${item.customerName} ${item.customerPhone} ${item.formTitle}`
        .toLowerCase()
        .includes(q);
    });
  }, [formSubmissions, search, statusFilter]);

  const filteredSubscribers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return subscribers;
    return subscribers.filter((s) => s.email.toLowerCase().includes(q));
  }, [subscribers, search]);

  const handleEnquiryStatusChange = async (
    item: EnquirySubmission,
    nextStatus: EnquiryStatus
  ) => {
    setBusyId(item.id);
    try {
      await updateEnquiryStatus(item.id, nextStatus);
      if (item.referenceNumber) {
        const mappedStage: ServiceStatusStage =
          nextStatus === 'completed'
            ? 'ready-for-pickup'
            : nextStatus === 'in-progress'
              ? 'document-check'
              : 'received';
        const remarks =
          nextStatus === 'completed'
            ? {
                mr: 'तुमची सेवा / काम पूर्ण झाले आहे. केंद्रावर येऊन प्रत घेऊ शकता.',
                en: 'Your service request is completed and ready for pickup at our desk.',
              }
            : nextStatus === 'in-progress'
              ? {
                  mr: 'तुमच्या अर्जावर प्रक्रिया आणि कागदपत्र तपासणी सुरू आहे.',
                  en: 'Our desk is currently reviewing documents and processing your request.',
                }
              : {
                  mr: 'आपली ऑनलाइन चौकशी प्राप्त झाली आहे.',
                  en: 'Enquiry received and queued at our counter.',
                };
        await upsertServiceTracking({
          referenceNumber: item.referenceNumber,
          applicantLabel: item.name.split(' ')[0] || 'Client',
          serviceName: {mr: item.serviceName, en: item.serviceName},
          stage: mappedStage,
          remarks,
        }).catch(() => {});
      }
      setToast({msg: `Enquiry marked as "${nextStatus}".`, type: 'success'});
    } catch (err) {
      setToast({
        msg: err instanceof Error ? err.message : 'Status update failed.',
        type: 'error',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleSubmissionStatusChange = async (id: string, nextStatus: EnquiryStatus) => {
    setBusyId(id);
    try {
      await updateFormSubmissionStatus(id, nextStatus);
      setToast({msg: `Form submission marked as "${nextStatus}".`, type: 'success'});
    } catch (err) {
      setToast({
        msg: err instanceof Error ? err.message : 'Status update failed.',
        type: 'error',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.type === 'enquiry') {
        await deleteEnquiry(deleteTarget.id);
      } else {
        await deleteNewsletterSubscriber(deleteTarget.id);
      }
      setDeleteTarget(null);
      setToast({msg: 'Record deleted.', type: 'success'});
    } catch (err) {
      setToast({
        msg: err instanceof Error ? err.message : 'Delete failed.',
        type: 'error',
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
          Customer Enquiries & Submissions
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
          Manage customer enquiry messages, dynamic form submissions, and newsletter signups.
        </p>
      </div>

      {/* Stats Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Pending</p>
          <p className="font-display text-xl font-bold text-orange-700 mt-0.5 tabular-nums">
            {pendingCount}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">In Progress</p>
          <p className="font-display text-xl font-bold text-blue-800 mt-0.5 tabular-nums">
            {inProgressCount}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Completed</p>
          <p className="font-display text-xl font-bold text-emerald-700 mt-0.5 tabular-nums">
            {completedCount}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Newsletter Emails</p>
          <p className="font-display text-xl font-bold text-slate-900 mt-0.5 tabular-nums">
            {subscribers.length}
          </p>
        </div>
      </div>

      <AdminToast
        message={toast.msg}
        type={toast.type}
        onClose={() => setToast({...toast, msg: ''})}
      />

      {/* Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        {[
          {
            id: 'enquiries' as const,
            label: `Contact Enquiries (${enquiries.length})`,
            icon: Inbox,
          },
          {
            id: 'submissions' as const,
            label: `Dynamic Form Submissions (${formSubmissions.length})`,
            icon: ClipboardList,
          },
          {
            id: 'newsletter' as const,
            label: `Newsletter Subscribers (${subscribers.length})`,
            icon: Mail,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
                active
                  ? 'bg-blue-950 text-white border-blue-950'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Filter Bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-8 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer name, phone, reference, service, or email..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>
        {activeTab !== 'newsletter' && (
          <div className="sm:col-span-4">
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'all' | EnquiryStatus)
              }
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        )}
      </div>

      {/* Tab 1: Enquiries */}
      {activeTab === 'enquiries' && (
        <div className="space-y-3">
          {filteredEnquiries.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              No enquiries matched your filters.
            </div>
          ) : (
            filteredEnquiries.map((item) => {
              const currentStatus: EnquiryStatus = item.status ?? 'pending';
              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-blue-900 tabular-nums">
                          {item.referenceNumber || item.id}
                        </span>
                        <span>·</span>
                        <span className="font-medium text-slate-700">{item.serviceName}</span>
                        <span>·</span>
                        <span className="tabular-nums">
                          {new Date(item.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <h3 className="font-display text-base font-bold text-slate-900">
                        {item.name} ·{' '}
                        <a
                          href={`tel:${item.phone}`}
                          className="text-blue-800 hover:underline font-mono text-sm tabular-nums"
                        >
                          {item.phone}
                        </a>
                        {item.village && (
                          <span className="text-xs font-normal text-slate-600 ml-2">
                            ({item.village})
                          </span>
                        )}
                      </h3>
                      {item.message && (
                        <p className="text-sm text-slate-700 leading-relaxed pt-1">
                          {item.message}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      {busyId === item.id && (
                        <Loader2 className="w-4 h-4 animate-spin text-blue-800" />
                      )}
                      {(
                        [
                          {val: 'pending', label: 'Pending', Icon: Clock},
                          {val: 'in-progress', label: 'In Progress', Icon: Clock},
                          {val: 'completed', label: 'Completed', Icon: CheckCircle2},
                        ] as const
                      ).map(({val, label}) => (
                        <button
                          key={val}
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => handleEnquiryStatusChange(item, val)}
                          className={`px-2.5 py-1 text-xs font-semibold rounded-md border cursor-pointer ${
                            currentStatus === val
                              ? 'bg-blue-950 text-white border-blue-950'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-white'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          setDeleteTarget({
                            type: 'enquiry',
                            id: item.id,
                            label: item.name,
                          })
                        }
                        aria-label={`Delete enquiry from ${item.name}`}
                        className="p-1.5 text-red-700 bg-red-50 border border-red-200 rounded-md hover:bg-red-100 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Tab 2: Dynamic Form Submissions */}
      {activeTab === 'submissions' && (
        <div className="space-y-3">
          {filteredSubmissions.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              No dynamic form submissions received yet.
            </div>
          ) : (
            filteredSubmissions.map((sub) => (
              <div
                key={sub.id}
                className="rounded-xl border border-slate-200 bg-white p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-blue-900">
                        {sub.formTitle}
                      </span>
                      <span>·</span>
                      <span className="tabular-nums">
                        {new Date(sub.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold text-slate-900 mt-1">
                      {sub.customerName} ·{' '}
                      <a
                        href={`tel:${sub.customerPhone}`}
                        className="text-blue-800 hover:underline font-mono text-sm tabular-nums"
                      >
                        {sub.customerPhone}
                      </a>
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {(['pending', 'in-progress', 'completed'] as EnquiryStatus[]).map(
                      (st) => (
                        <button
                          key={st}
                          type="button"
                          disabled={busyId === sub.id}
                          onClick={() => handleSubmissionStatusChange(sub.id, st)}
                          className={`px-2.5 py-1 text-xs font-semibold rounded-md border capitalize cursor-pointer ${
                            sub.status === st
                              ? 'bg-blue-950 text-white border-blue-950'
                              : 'bg-slate-50 text-slate-700 border-slate-200'
                          }`}
                        >
                          {st.replace('-', ' ')}
                        </button>
                      )
                    )}
                  </div>
                </div>

                {sub.responses.length > 0 && (
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-100 text-xs">
                    {sub.responses.map((res, idx) => (
                      <div key={idx} className="bg-slate-50 rounded-lg p-3">
                        <dt className="font-semibold text-slate-600">{res.label}</dt>
                        <dd className="text-slate-900 mt-0.5">
                          {res.fileUrl ? (
                            <a
                              href={res.fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-blue-800 font-semibold hover:underline"
                            >
                              <span>{res.fileName || 'View Attachment'}</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          ) : (
                            res.value || '—'
                          )}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 3: Newsletter Subscribers */}
      {activeTab === 'newsletter' && (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-700">
                <tr>
                  <th className="px-4 py-3">Subscriber Email</th>
                  <th className="px-4 py-3">Language</th>
                  <th className="px-4 py-3">Subscribed On</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredSubscribers.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                      No newsletter subscribers yet.
                    </td>
                  </tr>
                ) : (
                  filteredSubscribers.map((sub) => (
                    <tr key={sub.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {sub.email}
                      </td>
                      <td className="px-4 py-3 text-xs uppercase text-slate-600">
                        {sub.language}
                      </td>
                      <td className="px-4 py-3 text-xs font-mono text-slate-500 tabular-nums">
                        {new Date(sub.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteTarget({
                              type: 'subscriber',
                              id: sub.id,
                              label: sub.email,
                            })
                          }
                          className="p-1.5 text-red-700 bg-red-50 rounded hover:bg-red-100 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title="Delete Record?"
        description={`Are you sure you want to permanently remove "${deleteTarget?.label}"?`}
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
