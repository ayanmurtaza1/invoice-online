import { AlertCircle, CheckCircle2, Clock, FileEdit, Send } from 'lucide-react';
import type { InvoiceStatus } from '../types/invoice';

interface StatusTextProps {
  status: InvoiceStatus;
  className?: string;
}

const STATUS_CONFIG: Record<
  InvoiceStatus,
  { label: string; colorClass: string; Icon: typeof CheckCircle2 }
> = {
  draft: {
    label: 'Draft',
    colorClass: 'text-slate-600',
    Icon: FileEdit,
  },
  sent: {
    label: 'Sent',
    colorClass: 'text-sky-700',
    Icon: Send,
  },
  partial: {
    label: 'Partial',
    colorClass: 'text-amber-700',
    Icon: Clock,
  },
  paid: {
    label: 'Paid',
    colorClass: 'text-emerald-700',
    Icon: CheckCircle2,
  },
  overdue: {
    label: 'Overdue',
    colorClass: 'text-red-700',
    Icon: AlertCircle,
  },
};

export function StatusText({ status, className = '' }: StatusTextProps) {
  const { label, colorClass, Icon } = STATUS_CONFIG[status];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${colorClass} ${className}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      {label}
    </span>
  );
}
