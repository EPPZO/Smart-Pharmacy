import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ChevronLeft, ChevronRight, HeartPulse } from 'lucide-react';
import StatusPill from '../ui/StatusPill';
import { EmptyState } from '../ui/StateViews';

export default function PatientsTable({
  patients,
  title = 'Patients Overview',
  defaultPageSize = 4,
  showBloodFilter = false,
}) {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [medStatusFilter, setMedStatusFilter] = useState('All');
  const [bloodFilter, setBloodFilter] = useState('All');
  const [page, setPage] = useState(1);

  const bloodTypes = useMemo(() => {
    const set = new Set(patients.map((p) => p.bloodType));
    return ['All', ...Array.from(set).sort()];
  }, [patients]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return patients.filter((p) => {
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.assignedDoctor.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || p.overallStatus === statusFilter;
      const matchesMed = medStatusFilter === 'All' || p.lastMedicationStatus === medStatusFilter;
      const matchesBlood = bloodFilter === 'All' || p.bloodType === bloodFilter;
      return matchesSearch && matchesStatus && matchesMed && matchesBlood;
    });
  }, [patients, search, statusFilter, medStatusFilter, bloodFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / defaultPageSize));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * defaultPageSize;
  const pageItems = filtered.slice(startIndex, startIndex + defaultPageSize);

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setMedStatusFilter('All');
    setBloodFilter('All');
    setPage(1);
  };

  return (
    <section className="rounded-2xl border border-gray-200/90 bg-white shadow-xs">
      <div className="flex flex-col gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-[18px] font-semibold text-gray-900">{title}</h2>
          <p className="mt-0.5 text-[13px] text-gray-500">
            Select any patient row to inspect vitals history, medication schedules, and dispenser telemetry.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[200px] flex-1 sm:flex-initial">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Filter name or ID..."
              className="w-full rounded-xl border border-gray-200 bg-[#F6F7FB] py-2 pr-3 pl-9 text-[13px] text-gray-900 placeholder:text-gray-400 transition-colors duration-150 focus:border-[#6D28D9] focus:bg-white focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by overall status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-[13px] font-medium text-gray-700 transition-colors duration-150 focus:border-[#6D28D9] focus:outline-none"
          >
            <option value="All">Status: All</option>
            <option value="Stable">Stable</option>
            <option value="Attention">Attention</option>
            <option value="Critical">Critical</option>
          </select>

          <select
            aria-label="Filter by last medication status"
            value={medStatusFilter}
            onChange={(e) => {
              setMedStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-[13px] font-medium text-gray-700 transition-colors duration-150 focus:border-[#6D28D9] focus:outline-none"
          >
            <option value="All">Medication: All</option>
            <option value="Taken">Taken</option>
            <option value="Missed">Missed</option>
            <option value="Upcoming">Upcoming</option>
          </select>

          {showBloodFilter ? (
            <select
              aria-label="Filter by blood type"
              value={bloodFilter}
              onChange={(e) => {
                setBloodFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-[13px] font-medium text-gray-700 transition-colors duration-150 focus:border-[#6D28D9] focus:outline-none"
            >
              {bloodTypes.map((bt) => (
                <option key={bt} value={bt}>
                  {bt === 'All' ? 'Blood type: All' : bt}
                </option>
              ))}
            </select>
          ) : null}
        </div>
      </div>

      {pageItems.length === 0 ? (
        <div className="p-6">
          <EmptyState
            title="No matching patients found"
            description="Try adjusting your search query or clearing the active status filters."
            action={
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-xl bg-[#6D28D9] px-4 py-2 text-[13px] font-medium text-white transition-colors duration-150 hover:bg-[#5B21B6]"
              >
                Reset filters
              </button>
            }
          />
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] border-collapse text-left">
              <thead>
                <tr className="border-b border-gray-100 bg-[#F9FAFC] text-[13px] font-semibold text-gray-500">
                  <th className="py-3.5 pr-3 pl-5">Patient ID</th>
                  <th className="px-3 py-3.5">Patient Name</th>
                  <th className="px-3 py-3.5">Age</th>
                  <th className="px-3 py-3.5">Gender</th>
                  <th className="px-3 py-3.5">Blood Type</th>
                  <th className="px-3 py-3.5">Assigned Doctor</th>
                  <th className="px-3 py-3.5">Heart Rate</th>
                  <th className="px-3 py-3.5">Last Medication</th>
                  <th className="py-3.5 pr-5 pl-3">Overall Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-[14px]">
                {pageItems.map((patient) => {
                  const highHr = patient.vitals.heartRate > 100 || patient.vitals.heartRate < 55;
                  return (
                    <tr
                      key={patient.id}
                      onClick={() => navigate(`/patients/${patient.id}`)}
                      className="cursor-pointer transition-colors duration-150 hover:bg-violet-50/50"
                    >
                      <td className="tabular-nums py-3.5 pr-3 pl-5 font-medium text-[#6D28D9]">
                        {patient.id}
                      </td>
                      <td className="px-3 py-3.5">
                        <div className="font-semibold text-gray-900">{patient.name}</div>
                        <div className="text-[13px] text-gray-500">
                          {patient.conditions.slice(0, 2).join(', ')}
                        </div>
                      </td>
                      <td className="tabular-nums px-3 py-3.5 text-gray-700">{patient.age}</td>
                      <td className="px-3 py-3.5 text-gray-700">{patient.gender}</td>
                      <td className="px-3 py-3.5 font-medium text-gray-800">{patient.bloodType}</td>
                      <td className="px-3 py-3.5 text-gray-700">{patient.assignedDoctor}</td>
                      <td className="px-3 py-3.5">
                        <span
                          className={`tabular-nums inline-flex items-center gap-1.5 font-semibold ${
                            highHr ? 'text-rose-600' : 'text-gray-900'
                          }`}
                        >
                          <HeartPulse className="h-4 w-4 text-[#7C3AED]" />
                          {patient.vitals.heartRate} BPM
                        </span>
                      </td>
                      <td className="px-3 py-3.5">
                        <StatusPill status={patient.lastMedicationStatus} />
                      </td>
                      <td className="py-3.5 pr-5 pl-3">
                        <StatusPill status={patient.overallStatus} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-100 px-5 py-3.5 sm:flex-row">
            <p className="tabular-nums text-[13px] text-gray-500">
              Showing {startIndex + 1} to {Math.min(startIndex + defaultPageSize, filtered.length)} of{' '}
              {filtered.length} assigned patients
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-[13px] font-medium text-gray-700 transition-colors duration-150 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>
              <span className="tabular-nums px-2 text-[13px] font-medium text-gray-700">
                Page {safePage} of {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-[13px] font-medium text-gray-700 transition-colors duration-150 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-45"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
