import { AlertTriangle, CheckCircle2, Loader2, Slash, XCircle } from 'lucide-react';

interface StatusTextProps {
  status: 'passed' | 'failed' | 'flaky' | 'running' | 'cancelled' | 'warning' | 'Open' | 'In Progress' | 'Resolved' | 'Ready' | 'Busy' | 'Maintenance';
  size?: 'sm' | 'xs';
}

export function StatusText({ status, size = 'xs' }: StatusTextProps) {
  const textSize = size === 'sm' ? 'text-sm' : 'text-xs';

  switch (status) {
    case 'passed':
    case 'Resolved':
    case 'Ready':
      return (
        <span className={`inline-flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap ${textSize}`}>
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="capitalize">{status}</span>
        </span>
      );
    case 'failed':
    case 'Open':
      return (
        <span className={`inline-flex items-center gap-1.5 font-medium text-red-700 dark:text-red-400 whitespace-nowrap ${textSize}`}>
          <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="capitalize">{status}</span>
        </span>
      );
    case 'flaky':
    case 'warning':
    case 'In Progress':
    case 'Maintenance':
      return (
        <span className={`inline-flex items-center gap-1.5 font-medium text-amber-700 dark:text-amber-400 whitespace-nowrap ${textSize}`}>
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="capitalize">{status}</span>
        </span>
      );
    case 'running':
    case 'Busy':
      return (
        <span className={`inline-flex items-center gap-1.5 font-medium text-blue-700 dark:text-blue-400 whitespace-nowrap ${textSize}`}>
          <Loader2 className="w-3.5 h-3.5 shrink-0 animate-spin" aria-hidden="true" />
          <span className="capitalize">{status}</span>
        </span>
      );
    case 'cancelled':
    default:
      return (
        <span className={`inline-flex items-center gap-1.5 font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap ${textSize}`}>
          <Slash className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="capitalize">{status}</span>
        </span>
      );
  }
}
