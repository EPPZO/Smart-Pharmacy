import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Wifi,
  WifiOff,
  RefreshCw,
  Battery,
  Clock,
  AlertTriangle,
  ArrowUpRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import StatusPill from '../components/ui/StatusPill';
import { LoadingState } from '../components/ui/StateViews';

export default function DispensersPage() {
  const { patients, loadingData, syncDispenser } = useApp();
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState('All');
  const [syncingId, setSyncingId] = useState(null);

  const summary = useMemo(() => {
    const online = patients.filter((p) => p.dispenser.status === 'Online').length;
    const offline = patients.filter((p) => p.dispenser.status === 'Offline').length;
    const lowStock = patients.reduce(
      (acc, p) =>
        acc + p.dispenser.compartments.filter((c) => c.status === 'Low Stock').length,
      0
    );
    const failedEvents = patients.reduce(
      (acc, p) =>
        acc + p.dispenser.dispensingHistory.filter((h) => h.status === 'Failed').length,
      0
    );
    return { online, offline, lowStock, failedEvents };
  }, [patients]);

  const filteredPatients = useMemo(() => {
    if (statusFilter === 'All') return patients;
    if (statusFilter === 'Low Stock') {
      return patients.filter((p) =>
        p.dispenser.compartments.some((c) => c.status === 'Low Stock')
      );
    }
    return patients.filter((p) => p.dispenser.status === statusFilter);
  }, [patients, statusFilter]);

  if (loadingData) {
    return <LoadingState label="Loading connected smart pill dispensers..." />;
  }

  const handleSync = async (patientId) => {
    setSyncingId(patientId);
    try {
      await syncDispenser(patientId);
    } finally {
      setSyncingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-gray-900">
            Smart Pill Dispenser Monitoring
          </h1>
          <p className="mt-1 text-[14px] text-gray-500">
            Track IoT device connectivity, compartment pill stock, and scheduled dispensing events.
          </p>
        </div>

        <select
          aria-label="Filter dispensers"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="self-start rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-[13px] font-medium text-gray-700 focus:border-[#6D28D9] focus:outline-none sm:self-auto"
        >
          <option value="All">All devices ({patients.length})</option>
          <option value="Online">Online ({summary.online})</option>
          <option value="Offline">Offline ({summary.offline})</option>
          <option value="Low Stock">Low Stock Compartments</option>
        </select>
      </div>

      {/* Fleet KPI Strip */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-gray-200/90 bg-white p-4 shadow-xs">
          <p className="text-[13px] font-medium text-gray-500">Devices Online</p>
          <p className="tabular-nums mt-2 text-[26px] font-bold text-emerald-700">
            {summary.online}
          </p>
        </div>
        <div className="rounded-2xl border border-gray-200/90 bg-white p-4 shadow-xs">
          <p className="text-[13px] font-medium text-gray-500">Devices Offline</p>
          <p className="tabular-nums mt-2 text-[26px] font-bold text-rose-600">{summary.offline}</p>
        </div>
        <div className="rounded-2xl border border-gray-200/90 bg-white p-4 shadow-xs">
          <p className="text-[13px] font-medium text-gray-500">Low Stock Compartments</p>
          <p className="tabular-nums mt-2 text-[26px] font-bold text-amber-700">
            {summary.lowStock}
          </p>
        </div>
        <div className="rounded-2xl border border-gray-200/90 bg-white p-4 shadow-xs">
          <p className="text-[13px] font-medium text-gray-500">Failed Dispensing Events</p>
          <p className="tabular-nums mt-2 text-[26px] font-bold text-rose-600">
            {summary.failedEvents}
          </p>
        </div>
      </section>

      {/* Dispenser Cards */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {filteredPatients.map((pt) => {
          const { dispenser } = pt;
          const isOnline = dispenser.status === 'Online';
          const lowStockSlots = dispenser.compartments.filter((c) => c.status === 'Low Stock');
          return (
            <article
              key={dispenser.deviceId}
              className="rounded-2xl border border-gray-200/90 bg-white p-5 shadow-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-100 pb-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-[16px] font-semibold text-gray-900">
                      {dispenser.deviceId}
                    </h2>
                    <StatusPill status={dispenser.status} />
                  </div>
                  <p className="mt-1 text-[13px] text-gray-600">
                    Patient:{' '}
                    <button
                      type="button"
                      onClick={() => navigate(`/patients/${pt.id}`)}
                      className="font-semibold text-[#6D28D9] hover:underline"
                    >
                      {pt.name} ({pt.id})
                    </button>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSync(pt.id)}
                    disabled={syncingId === pt.id}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-[13px] font-medium text-gray-700 transition-colors duration-150 hover:border-[#6D28D9]/40 hover:text-[#6D28D9]"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${syncingId === pt.id ? 'animate-spin' : ''}`}
                    />
                    Sync
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/patients/${pt.id}`)}
                    className="inline-flex items-center gap-1 rounded-xl bg-violet-50 px-3 py-1.5 text-[13px] font-semibold text-[#6D28D9] transition-colors duration-150 hover:bg-violet-100"
                  >
                    Details
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3 rounded-xl bg-[#F8F9FC] p-3 text-[13px]">
                <div>
                  <span className="flex items-center gap-1.5 text-gray-500">
                    {isOnline ? (
                      <Wifi className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <WifiOff className="h-3.5 w-3.5 text-rose-600" />
                    )}
                    Last Sync
                  </span>
                  <p className="mt-0.5 font-semibold text-gray-900">
                    {dispenser.lastCommunication}
                  </p>
                </div>
                <div>
                  <span className="flex items-center gap-1.5 text-gray-500">
                    <Battery className="h-3.5 w-3.5 text-[#6D28D9]" />
                    Battery
                  </span>
                  <p className="tabular-nums mt-0.5 font-semibold text-gray-900">
                    {dispenser.batteryLevel}%
                  </p>
                </div>
                <div>
                  <span className="flex items-center gap-1.5 text-gray-500">
                    <Clock className="h-3.5 w-3.5 text-[#6D28D9]" />
                    Next Dose
                  </span>
                  <p className="tabular-nums mt-0.5 font-semibold text-gray-900">
                    {dispenser.nextScheduledTime}
                  </p>
                </div>
              </div>

              {lowStockSlots.length > 0 || !isOnline ? (
                <div className="mt-3 flex items-start gap-2 rounded-xl bg-amber-50 px-3.5 py-2.5 text-[13px] text-amber-900">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <span>
                    {!isOnline
                      ? 'Dispenser is currently offline. Check home Wi-Fi or battery status.'
                      : `Low medication stock in ${lowStockSlots.map((s) => `${s.slot} (${s.pillsRemaining} left)`).join(', ')}.`}
                  </span>
                </div>
              ) : null}

              <div className="mt-4">
                <h3 className="text-[13px] font-semibold text-gray-700">Compartment Levels</h3>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {dispenser.compartments
                    .filter((c) => c.status !== 'Unused')
                    .map((comp) => (
                      <div
                        key={comp.slot}
                        className="flex items-center justify-between rounded-xl border border-gray-100 px-3 py-2 text-[13px]"
                      >
                        <div className="min-w-0 pr-2">
                          <p className="truncate font-medium text-gray-900">
                            {comp.slot} · {comp.medicationName}
                          </p>
                          <p className="tabular-nums text-gray-500">
                            {comp.pillsRemaining}/{comp.capacity} pills
                          </p>
                        </div>
                        <StatusPill status={comp.status} />
                      </div>
                    ))}
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
