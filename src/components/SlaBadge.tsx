import React, { useState, useEffect } from 'react';
import { Clock, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface SlaBadgeProps {
  dueDate?: string;
  slaDeadline?: string;
  status: string;
  resolvedAt?: string;
  className?: string;
}

export const SlaBadge: React.FC<SlaBadgeProps> = ({
  dueDate,
  slaDeadline,
  status,
  resolvedAt,
  className = ''
}) => {
  const [now, setNow] = useState(Date.now());

  // Update timer every minute
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);

  const targetDateStr = dueDate || slaDeadline;
  const isResolved = status === 'resolved' || status === 'Resolved';

  if (isResolved) {
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-300 ${className}`}>
        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
        <span>RESOLVED</span>
      </span>
    );
  }

  if (!targetDateStr) {
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono text-slate-500 bg-slate-100 ${className}`}>
        <Clock className="w-3 h-3" />
        <span>No SLA</span>
      </span>
    );
  }

  const targetTime = new Date(targetDateStr).getTime();
  const diffMs = targetTime - now;

  // OVERDUE
  if (diffMs < 0) {
    const absMs = Math.abs(diffMs);
    const hours = Math.floor(absMs / 3600000);
    const days = Math.floor(hours / 24);
    const remHours = hours % 24;
    const timeText = days > 0 ? `${days}d ${remHours}h` : `${hours}h`;

    return (
      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-black bg-red-100 text-red-800 border border-red-400 animate-pulse ring-1 ring-red-400 ${className}`}>
        <AlertTriangle className="w-3 h-3 text-red-600" />
        <span>OVERDUE by {timeText}</span>
      </span>
    );
  }

  // DUE SOON (< 8 hours)
  const hoursLeft = Math.floor(diffMs / 3600000);
  const minutesLeft = Math.floor((diffMs % 3600000) / 60000);

  if (hoursLeft < 8) {
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-50 text-amber-800 border border-amber-300 ${className}`}>
        <Clock className="w-3 h-3 text-amber-600" />
        <span>Due in {hoursLeft}h {minutesLeft}m</span>
      </span>
    );
  }

  // WITHIN SLA (> 8 hours)
  const daysLeft = Math.floor(hoursLeft / 24);
  const remHours = hoursLeft % 24;
  const timeText = daysLeft > 0 ? `${daysLeft}d ${remHours}h` : `${hoursLeft}h`;

  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-medium bg-slate-50 text-slate-700 border border-slate-200 ${className}`}>
      <Clock className="w-3 h-3 text-slate-500" />
      <span>Due in {timeText}</span>
    </span>
  );
};
