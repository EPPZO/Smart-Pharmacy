import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCheck, Info, SlidersHorizontal, ArrowUpRight, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import StatusPill from '../components/ui/StatusPill';
import { EmptyState, LoadingState } from '../components/ui/StateViews';

export default function AlertsPage() {
  const { patients, alerts, loadingData, markAlertRead, markAllAlertsRead } = useApp();
  const navigate = useNavigate();

  const [patientFilter, setPatientFilter] = useState('All');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [readFilter, setReadFilter] = useState('All');
  const [markingAll, setMarkingAll] = useState(false);

  const handleMarkAllRead = async () => {
    setMarkingAll(true);
    try {
      await markAllAlertsRead();
    } finally {
      setMarkingAll(false);
    }
  };

  const filtered = useMemo(() => {
    return alerts.filter((a) => {
      const matchesPatient = patientFilter === 'All' || a.patientId === patientFilter;
      const matchesSeverity = severityFilter === 'All' || a.severity === severityFilter;
      const matchesRead =
        readFilter === 'All' ||
        (readFilter === 'Unread' && !a.read) ||
        (readFilter === 'Read' && a.read);
      return matchesPatient && matchesSeverity && matchesRead;
    });
  }, [alerts, patientFilter, severityFilter, readFilter]);

  const counts = useMemo(() => {
    return {
      critical: alerts.filter((a) => a.severity === 'Critical').length,
      warning: alerts.filter((a) => a.severity === 'Warning').length,
      informational: alerts.filter((a) => a.severity === 'Informational').length,
      unread: alerts.filter((a) => !a.read).length,
    };
  }, [alerts]);

  if (loadingData) {
    return <LoadingState label="Loading alerts and notifications..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-gray-900">
            Alerts & Notifications
          </h1>
          <p className="mt-1 text-[14px] text-gray-500">
            Threshold-based monitoring events for vitals readings, missed schedules, and dispenser connectivity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/settings')}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-[13px] font-semibold text-gray-700 transition-colors duration-150 hover:border-[#6D28D9]/40 hover:text-[#6D28D9]"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Configure thresholds
          </button>
          <button
            type="button"
            disabled={counts.unread === 0 || markingAll}
            onClick={handleMarkAllRead}
            className="inline-flex items-center gap-2 rounded-xl bg-[#6D28D9] px-4 py-2 text-[13px] font-semibold text-white transition-colors duration-150 hover:bg-[#5B21B6] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CheckCheck className="h-4 w-4" />
            {markingAll
              ? 'Marking all read...'
              : counts.unread > 0
                ? `Mark all as read (${counts.unread})`
                : 'All alerts read'}
          </button>
        </div>
      </div>

      {/* Clinical Decision-Support Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-violet-200/80 bg-violet-50/70 px-4 py-3.5 text-[13px] text-violet-950">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#6D28D9]" />
        <p>
          These alerts are configurable remote monitoring indicators based on your threshold settings.
          They are intended to assist clinical review and do not constitute automatic medical diagnoses.
        </p>
      </div>

      {/* Severity Summary Strip */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-gray-200/90 bg-white p-4 shadow-xs">
          <p className="text-[13px] font-medium text-gray-500">Critical Alerts</p>
          <p className="tabular-nums mt-2 text-[26px] font-bold text-rose-600">{counts.critical}</p>
        </div>
        <div className="rounded-2xl border border-gray-200/90 bg-white p-4 shadow-xs">
          <p className="text-[13px] font-medium text-gray-500">Warnings</p>
          <p className="tabular-nums mt-2 text-[26px] font-bold text-amber-700">{counts.warning}</p>
        </div>
        <div className="rounded-2xl border border-gray-200/90 bg-white p-4 shadow-xs">
          <p className="text-[13px] font-medium text-gray-500">Informational</p>
          <p className="tabular-nums mt-2 text-[26px] font-bold text-slate-700">
            {counts.informational}
          </p>
        </div>
        <div className="rounded-2xl border border-gray-200/90 bg-white p-4 shadow-xs">
          <p className="text-[13px] font-medium text-gray-500">Unread</p>
          <p className="tabular-nums mt-2 text-[26px] font-bold text-[#6D28D9]">{counts.unread}</p>
        </div>
      </section>

      {/* Filter Bar + Alert List */}
      <section className="rounded-2xl border border-gray-200/90 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-5">
          <h2 className="text-[18px] font-semibold text-gray-900">
            Alert Feed ({filtered.length})
          </h2>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Filter by patient"
              value={patientFilter}
              onChange={(e) => setPatientFilter(e.target.value)}
              className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-[13px] font-medium text-gray-700 focus:border-[#6D28D9] focus:outline-none"
            >
              <option value="All">All patients</option>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by severity"
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-[13px] font-medium text-gray-700 focus:border-[#6D28D9] focus:outline-none"
            >
              <option value="All">Severity: All</option>
              <option value="Critical">Critical</option>
              <option value="Warning">Warning</option>
              <option value="Informational">Informational</option>
            </select>

            <div
              role="tablist"
              aria-label="Read status filter"
              className="inline-flex rounded-xl border border-gray-200 bg-[#F6F7FB] p-0.5"
            >
              {['All', 'Unread', 'Read'].map((tab) => {
                const active = readFilter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setReadFilter(tab)}
                    className={`rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors duration-150 ${
                      active ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No alerts match these filters"
              description="Adjust your severity, patient, or read-status filters to view other notifications."
            />
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {filtered.map((alert) => (
              <li
                key={alert.id}
                className={`flex flex-col justify-between gap-4 p-5 transition-colors duration-150 sm:flex-row sm:items-start ${
                  !alert.read ? 'bg-violet-50/35' : 'bg-white'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <StatusPill status={alert.severity} />
                    <span className="text-[13px] font-semibold text-gray-700">{alert.type}</span>
                    <span className="tabular-nums text-[13px] text-gray-400">
                      · {alert.timestamp}
                    </span>
                    {!alert.read ? (
                      <span className="h-2 w-2 rounded-full bg-[#6D28D9]" aria-label="Unread" />
                    ) : null}
                  </div>
                  <h3 className="mt-2 text-[15px] font-semibold text-gray-900">{alert.title}</h3>
                  <p className="mt-1 max-w-[65ch] text-[14px] text-gray-600">{alert.description}</p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-4 text-[13px]">
                    <button
                      type="button"
                      onClick={() => navigate(`/patients/${alert.patientId}`)}
                      className="inline-flex items-center gap-1 font-semibold text-[#6D28D9] hover:underline"
                    >
                      {alert.patientName} ({alert.patientId})
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                    <span className="tabular-nums font-medium text-gray-700">
                      Reading: {alert.metricValue}
                    </span>
                  </div>
                </div>

                <div className="shrink-0">
                  <button
                    type="button"
                    onClick={() => markAlertRead(alert.id, !alert.read)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[13px] font-medium transition-colors duration-150 ${
                      alert.read
                        ? 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                        : 'border-violet-200 bg-white text-[#6D28D9] hover:bg-violet-50'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                    {alert.read ? 'Mark unread' : 'Mark as read'}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
