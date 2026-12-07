import { AlertTriangle, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { ClearingStatus } from '../types/fico';

interface FicoStatusIndicatorProps {
  status: ClearingStatus | 'Within Plan' | 'Near Limit' | 'Over Budget';
}

export function FicoStatusIndicator({ status }: FicoStatusIndicatorProps) {
  if (status === 'Cleared' || status === 'Posted' || status === 'Within Plan') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
        <span>{status}</span>
      </span>
    );
  }
  if (status === 'Open') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 whitespace-nowrap">
        <Clock className="w-3.5 h-3.5 text-blue-600 shrink-0" aria-hidden="true" />
        <span>Open</span>
      </span>
    );
  }
  if (status === 'Near Limit') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 whitespace-nowrap">
        <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
        <span>Near Limit</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 whitespace-nowrap">
      <XCircle className="w-3.5 h-3.5 text-red-600 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}
