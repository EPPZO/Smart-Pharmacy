const STATUS_STYLES = {
  Stable: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  Online: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  Taken: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  Dispensed: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  Normal: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  Attention: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200',
  Warning: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200',
  Upcoming: 'bg-violet-50 text-violet-700 ring-1 ring-violet-200',
  Informational: 'bg-slate-100 text-slate-700 ring-1 ring-slate-200',
  'Low Stock': 'bg-amber-50 text-amber-800 ring-1 ring-amber-200',
  Critical: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200',
  Missed: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200',
  Offline: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200',
  Failed: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200',
  Unused: 'bg-gray-100 text-gray-500 ring-1 ring-gray-200',
};

export default function StatusPill({ status }) {
  const style = STATUS_STYLES[status] || 'bg-gray-100 text-gray-700 ring-1 ring-gray-200';
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[13px] font-medium whitespace-nowrap ${style}`}
    >
      {status}
    </span>
  );
}
