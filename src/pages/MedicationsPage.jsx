import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Pencil, Trash2, History, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import StatusPill from '../components/ui/StatusPill';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { EmptyState, LoadingState } from '../components/ui/StateViews';
import MedicationFormModal from '../components/medications/MedicationFormModal';
import MedicationHistoryModal from '../components/medications/MedicationHistoryModal';

export default function MedicationsPage() {
  const {
    patients,
    medications,
    loadingData,
    addMedication,
    updateMedication,
    deleteMedication,
  } = useApp();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [patientFilter, setPatientFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMed, setEditingMed] = useState(null);
  const [historyMed, setHistoryMed] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const patientMap = useMemo(() => {
    const map = {};
    patients.forEach((p) => {
      map[p.id] = p;
    });
    return map;
  }, [patients]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return medications.filter((m) => {
      const pName = patientMap[m.patientId]?.name || '';
      const matchesSearch =
        !q || m.name.toLowerCase().includes(q) || pName.toLowerCase().includes(q);
      const matchesPatient = patientFilter === 'All' || m.patientId === patientFilter;
      const matchesStatus = statusFilter === 'All' || m.status === statusFilter;
      return matchesSearch && matchesPatient && matchesStatus;
    });
  }, [medications, patientMap, search, patientFilter, statusFilter]);

  const counts = useMemo(() => {
    return {
      total: medications.length,
      taken: medications.filter((m) => m.status === 'Taken').length,
      missed: medications.filter((m) => m.status === 'Missed').length,
      upcoming: medications.filter((m) => m.status === 'Upcoming').length,
    };
  }, [medications]);

  if (loadingData) {
    return <LoadingState label="Loading medication schedules..." />;
  }

  const handleSave = async (formData) => {
    if (editingMed) {
      await updateMedication(editingMed.id, formData);
    } else {
      await addMedication(formData);
    }
    setEditingMed(null);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await deleteMedication(deleteTarget.id);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-gray-900">
            Medication Management
          </h1>
          <p className="mt-1 text-[14px] text-gray-500">
            Manage prescriptions, dispensing schedules, and daily adherence across your assigned patients.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingMed(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-[#6D28D9] px-4 py-2 text-[13px] font-semibold text-white transition-colors duration-150 hover:bg-[#5B21B6] sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          Add New Medication
        </button>
      </div>

      {/* Summary Strip */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-gray-200/90 bg-white p-4 shadow-xs">
          <p className="text-[13px] font-medium text-gray-500">Scheduled Doses Today</p>
          <p className="tabular-nums mt-2 text-[26px] font-bold text-gray-900">{counts.total}</p>
        </div>
        <div className="rounded-2xl border border-gray-200/90 bg-white p-4 shadow-xs">
          <p className="text-[13px] font-medium text-gray-500">Taken</p>
          <p className="tabular-nums mt-2 text-[26px] font-bold text-emerald-700">{counts.taken}</p>
        </div>
        <div className="rounded-2xl border border-gray-200/90 bg-white p-4 shadow-xs">
          <p className="text-[13px] font-medium text-gray-500">Missed</p>
          <p className="tabular-nums mt-2 text-[26px] font-bold text-rose-600">{counts.missed}</p>
        </div>
        <div className="rounded-2xl border border-gray-200/90 bg-white p-4 shadow-xs">
          <p className="text-[13px] font-medium text-gray-500">Upcoming</p>
          <p className="tabular-nums mt-2 text-[26px] font-bold text-[#6D28D9]">{counts.upcoming}</p>
        </div>
      </section>

      {/* Filters & Table */}
      <section className="rounded-2xl border border-gray-200/90 bg-white shadow-xs">
        <div className="flex flex-col gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search medication or patient..."
              className="w-full rounded-xl border border-gray-200 bg-[#F6F7FB] py-2 pr-3 pl-9 text-[13px] text-gray-900 placeholder:text-gray-400 focus:border-[#6D28D9] focus:bg-white focus:outline-none"
            />
          </div>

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
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-[13px] font-medium text-gray-700 focus:border-[#6D28D9] focus:outline-none"
            >
              <option value="All">Status: All</option>
              <option value="Taken">Taken</option>
              <option value="Missed">Missed</option>
              <option value="Upcoming">Upcoming</option>
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No matching medications"
              description="Try clearing your search or status filter."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] border-collapse text-left">
              <thead>
                <tr className="border-b border-gray-100 bg-[#F9FAFC] text-[13px] font-semibold text-gray-500">
                  <th className="py-3.5 pr-3 pl-5">Medication</th>
                  <th className="px-3 py-3.5">Patient</th>
                  <th className="px-3 py-3.5">Dosage</th>
                  <th className="px-3 py-3.5">Frequency</th>
                  <th className="px-3 py-3.5">Scheduled</th>
                  <th className="px-3 py-3.5">Duration</th>
                  <th className="px-3 py-3.5">Status</th>
                  <th className="py-3.5 pr-5 pl-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-[14px]">
                {filtered.map((med) => {
                  const pt = patientMap[med.patientId];
                  return (
                    <tr key={med.id} className="hover:bg-gray-50/70">
                      <td className="py-3.5 pr-3 pl-5">
                        <p className="font-semibold text-gray-900">{med.name}</p>
                        <p className="text-[13px] text-gray-500">Compartment {med.compartment}</p>
                      </td>
                      <td className="px-3 py-3.5">
                        <button
                          type="button"
                          onClick={() => navigate(`/patients/${med.patientId}`)}
                          className="font-medium text-[#6D28D9] hover:underline"
                        >
                          {pt?.name || med.patientId}
                        </button>
                      </td>
                      <td className="px-3 py-3.5 text-gray-700">{med.dosage}</td>
                      <td className="px-3 py-3.5 text-gray-700">{med.frequency}</td>
                      <td className="tabular-nums px-3 py-3.5 font-medium text-gray-900">
                        {med.scheduledTime}
                      </td>
                      <td className="tabular-nums px-3 py-3.5 text-[13px] text-gray-600">
                        {med.startDate} to {med.endDate}
                      </td>
                      <td className="px-3 py-3.5">
                        <StatusPill status={med.status} />
                      </td>
                      <td className="py-3.5 pr-5 pl-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setHistoryMed(med)}
                            title="View history"
                            className="rounded-lg p-1.5 text-gray-500 transition-colors duration-150 hover:bg-violet-50 hover:text-[#6D28D9]"
                          >
                            <History className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingMed(med);
                              setModalOpen(true);
                            }}
                            title="Edit medication"
                            className="rounded-lg p-1.5 text-gray-500 transition-colors duration-150 hover:bg-violet-50 hover:text-[#6D28D9]"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(med)}
                            title="Delete medication"
                            className="rounded-lg p-1.5 text-gray-500 transition-colors duration-150 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <MedicationFormModal
        open={modalOpen}
        initialData={editingMed}
        patients={patients}
        onClose={() => {
          setModalOpen(false);
          setEditingMed(null);
        }}
        onSave={handleSave}
      />

      <MedicationHistoryModal medication={historyMed} onClose={() => setHistoryMed(null)} />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete medication schedule?"
        message={
          deleteTarget
            ? `Delete ${deleteTarget.name} (${deleteTarget.dosage}) from the patient's medication schedule?`
            : ''
        }
        confirmLabel="Delete medication"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
