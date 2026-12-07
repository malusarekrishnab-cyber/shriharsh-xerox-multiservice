import {AlertTriangle, CheckCircle2, Loader2, X} from 'lucide-react';
import React from 'react';
import {ServiceAvailabilityStatus} from '../../types';

export function AdminToast({
  message,
  type = 'success',
  onClose,
}: {
  message: string;
  type?: 'success' | 'error';
  onClose: () => void;
}) {
  if (!message) return null;
  const isErr = type === 'error';
  return (
    <div
      role={isErr ? 'alert' : 'status'}
      className={`rounded-lg border px-4 py-3 flex items-center justify-between gap-3 text-xs sm:text-sm font-medium ${
        isErr
          ? 'bg-red-50 border-red-200 text-red-900'
          : 'bg-emerald-50 border-emerald-200 text-emerald-950'
      }`}
    >
      <div className="flex items-center gap-2">
        {isErr ? (
          <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
        ) : (
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
        )}
        <span>{message}</span>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss notification"
        className="p-1 opacity-70 hover:opacity-100 cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

export function ConfirmDeleteModal({
  open,
  title,
  description,
  busy = false,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  description: string;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 space-y-5 shadow-lg">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-red-50 border border-red-200 flex items-center justify-center text-red-600 shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">{title}</h3>
            <p className="text-sm text-slate-600 mt-1 leading-relaxed">{description}</p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-red-700 hover:bg-red-800 disabled:opacity-60 rounded-lg cursor-pointer"
          >
            {busy && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>Confirm Delete</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export const AVAILABILITY_OPTIONS: Array<{
  value: ServiceAvailabilityStatus;
  label: string;
  dotClass: string;
}> = [
  {value: 'available', label: 'Available', dotClass: 'bg-emerald-600'},
  {value: 'unavailable', label: 'Unavailable', dotClass: 'bg-red-600'},
  {
    value: 'temporarily-closed',
    label: 'Temporarily Closed',
    dotClass: 'bg-amber-600',
  },
  {value: 'coming-soon', label: 'Coming Soon', dotClass: 'bg-blue-600'},
  {value: 'on-hold', label: 'On Hold', dotClass: 'bg-slate-500'},
];
