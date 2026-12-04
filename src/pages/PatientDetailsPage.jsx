import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Phone,
  ShieldAlert,
  HeartPulse,
  Gauge,
  Wind,
  Thermometer,
  Droplets,
  Activity,
  Plus,
  Pencil,
  Trash2,
  History,
  Wifi,
  WifiOff,
  RefreshCw,
  Battery,
  Clock,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import StatusPill from '../components/ui/StatusPill';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { EmptyState, LoadingState } from '../components/ui/StateViews';
import VitalsChartsPanel from '../components/health/VitalsChartsPanel';
import MedicationFormModal from '../components/medications/MedicationFormModal';
import MedicationHistoryModal from '../components/medications/MedicationHistoryModal';

export default function PatientDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    patients,
    medications,
    loadingData,
    addMedication,
    updateMedication,
    deleteMedication,
    syncDispenser,
  } = useApp();

  const [medModalOpen, setMedModalOpen] = useState(false);
  const [editingMed, setEditingMed] = useState(null);
  const [historyMed, setHistoryMed] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [syncing, setSyncing] = useState(false);

  const patient = useMemo(() => patients.find((p) => p.id === id), [patients, id]);

  const patientMeds = useMemo(
    () => medications.filter((m) => m.patientId === id),
    [medications, id]
  );

  const adherenceSummary = useMemo(() => {
    const total = patientMeds.length;
    const taken = patientMeds.filter((m) => m.status === 'Taken').length;
    const missed = patientMeds.filter((m) => m.status === 'Missed').length;
    const upcoming = patientMeds.filter((m) => m.status === 'Upcoming').length;
    return { total, taken, missed, upcoming };
  }, [patientMeds]);

  if (loadingData) {
    return <LoadingState label="Loading patient clinical record..." />;
  }

  if (!patient) {
    return (
      <EmptyState
        title="Patient record unavailable"
        description="This patient does not exist or is not assigned to your clinical account."
        action={
          <button
            type="button"
            onClick={() => navigate('/patients')}
            className="rounded-xl bg-[#6D28D9] px-4 py-2 text-[14px] font-medium text-white hover:bg-[#5B21B6]"
          >
            Return to My Patients
          </button>
        }
      />
    );
  }

  const { vitals, dispenser } = patient;

  const vitalCards = [
    {
      label: 'Heart Rate',
      value: `${vitals.heartRate}`,
      unit: 'BPM',
      range: 'Normal: 60 to 100',
      alert: vitals.heartRate > 100 || vitals.heartRate < 55,
      icon: HeartPulse,
    },
    {
      label: 'Blood Pressure',
      value: `${vitals.bloodPressure.systolic}/${vitals.bloodPressure.diastolic}`,
      unit: 'mmHg',
      range: 'Target: < 140/90',
      alert: vitals.bloodPressure.systolic >= 145 || vitals.bloodPressure.diastolic >= 90,
      icon: Gauge,
    },
    {
      label: 'Blood Oxygen (SpO2)',
      value: `${vitals.spo2}`,
      unit: '%',
      range: 'Normal: 95 to 100%',
      alert: vitals.spo2 < 93,
      icon: Wind,
    },
    {
      label: 'Body Temperature',
      value: `${vitals.temperature.toFixed(1)}`,
      unit: '°C',
      range: 'Normal: 36.1 to 37.2°C',
      alert: vitals.temperature >= 37.8,
      icon: Thermometer,
    },
    {
      label: 'Blood Glucose',
      value: `${vitals.glucose}`,
      unit: 'mg/dL',
      range: 'Fasting: 70 to 130',
      alert: vitals.glucose >= 180,
      icon: Droplets,
    },
    {
      label: 'Respiration Rate',
      value: `${vitals.respirationRate}`,
      unit: 'breaths/min',
      range: 'Normal: 12 to 20',
      alert: vitals.respirationRate > 20,
      icon: Activity,
    },
  ];

  const handleSaveMed = async (formData) => {
    if (editingMed) {
      await updateMedication(editingMed.id, formData);
    } else {
      await addMedication({ ...formData, patientId: patient.id });
    }
    setEditingMed(null);
  };

  const handleDeleteMed = async () => {
    if (!deleteTarget) return;
    await deleteMedication(deleteTarget.id);
    setDeleteTarget(null);
  };

  const handleSyncDispenser = async () => {
    setSyncing(true);
    try {
      await syncDispenser(patient.id);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Back link */}
      <button
        type="button"
        onClick={() => navigate('/patients')}
        className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-gray-600 transition-colors duration-150 hover:text-[#6D28D9]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Patients
      </button>

      {/* Patient Profile Summary Header */}
      <section className="rounded-2xl border border-gray-200/90 bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 pb-5 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-violet-50 text-lg font-bold text-[#6D28D9]">
              {patient.name
                .split(' ')
                .map((n) => n[0])
                .join('')}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-[22px] font-bold tracking-tight text-gray-900">
                  {patient.name}
                </h1>
                <StatusPill status={patient.overallStatus} />
              </div>
              <p className="tabular-nums mt-1 text-[14px] text-gray-600">
                ID: {patient.id} · {patient.age} yrs · {patient.gender} · Blood Type {patient.bloodType}
              </p>
              <p className="mt-0.5 text-[13px] text-gray-500">
                Conditions: {patient.conditions.join(', ')}
              </p>
            </div>
          </div>

          <div className="tabular-nums text-[13px] text-gray-500 lg:text-right">
            <p className="font-medium text-gray-900">Assigned Physician: {patient.assignedDoctor}</p>
            <p className="mt-0.5">Last telemetry reading: {vitals.recordedAt}</p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex items-start gap-3">
            <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#6D28D9]" />
            <div>
              <p className="text-[13px] font-medium text-gray-500">Contact Information</p>
              <p className="tabular-nums mt-0.5 text-[14px] font-medium text-gray-900">
                {patient.phone}
              </p>
              <p className="text-[13px] text-gray-500">{patient.email}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <div>
              <p className="text-[13px] font-medium text-gray-500">Emergency Contact</p>
              <p className="mt-0.5 text-[14px] font-medium text-gray-900">
                {patient.emergencyContact.name} ({patient.emergencyContact.relation})
              </p>
              <p className="tabular-nums text-[13px] text-gray-500">
                {patient.emergencyContact.phone}
              </p>
            </div>
          </div>

          <div>
            <p className="text-[13px] font-medium text-gray-500">Home Address</p>
            <p className="mt-0.5 text-[14px] font-medium text-gray-900">{patient.address}</p>
            <p className="text-[13px] text-gray-500">Dispenser ID: {dispenser.deviceId}</p>
          </div>
        </div>
      </section>

      {/* 6 Health Monitoring Cards */}
      <section>
        <h2 className="mb-3 text-[18px] font-semibold text-gray-900">Current Health Readings</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {vitalCards.map((v) => {
            const Icon = v.icon;
            return (
              <div
                key={v.label}
                className={`rounded-2xl border bg-white p-4 shadow-xs ${
                  v.alert ? 'border-rose-300 bg-rose-50/20' : 'border-gray-200/90'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-medium text-gray-600">{v.label}</span>
                  <Icon className={`h-4 w-4 ${v.alert ? 'text-rose-600' : 'text-[#6D28D9]'}`} />
                </div>
                <div className="mt-3 flex items-baseline gap-1.5">
                  <span
                    className={`tabular-nums text-[24px] font-bold leading-none ${
                      v.alert ? 'text-rose-700' : 'text-gray-900'
                    }`}
                  >
                    {v.value}
                  </span>
                  <span className="text-[13px] font-medium text-gray-500">{v.unit}</span>
                </div>
                <p className="mt-2 text-[13px] text-gray-500">{v.range}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive Health Charts */}
      <VitalsChartsPanel vitalsHistory={patient.vitalsHistory} patientName={patient.name} />

      {/* Medication Management & Adherence */}
      <section className="rounded-2xl border border-gray-200/90 bg-white p-5 shadow-xs">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 pb-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-[18px] font-semibold text-gray-900">
              Medication Schedule & Adherence
            </h2>
            <p className="mt-0.5 text-[13px] text-gray-500">
              Manage prescribed medications, dispenser slots, and daily intake compliance.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingMed(null);
              setMedModalOpen(true);
            }}
            className="inline-flex items-center gap-2 self-start rounded-xl bg-[#6D28D9] px-4 py-2 text-[13px] font-semibold text-white transition-colors duration-150 hover:bg-[#5B21B6] sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            Add New Medication
          </button>
        </div>

        {/* Adherence Progress Strip */}
        <div className="mt-5 grid grid-cols-1 gap-5 rounded-xl bg-[#F8F9FC] p-4 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <div className="flex items-center justify-between text-[13px]">
              <span className="font-semibold text-gray-900">Overall Medication Adherence</span>
              <span className="tabular-nums font-bold text-[#6D28D9]">{patient.adherenceRate}%</span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-gray-200">
              <div
                className="h-full rounded-full bg-[#6D28D9] transition-transform duration-300"
                style={{ width: `${patient.adherenceRate}%` }}
              />
            </div>
            <p className="mt-1.5 text-[13px] text-gray-500">
              Based on confirmed smart dispenser pickup events over the past 30 days.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-7">
            <div className="rounded-xl bg-white px-3.5 py-2.5">
              <p className="text-[13px] text-gray-500">Scheduled Today</p>
              <p className="tabular-nums mt-1 text-lg font-bold text-gray-900">
                {adherenceSummary.total}
              </p>
            </div>
            <div className="rounded-xl bg-white px-3.5 py-2.5">
              <p className="text-[13px] text-gray-500">Taken</p>
              <p className="tabular-nums mt-1 text-lg font-bold text-emerald-700">
                {adherenceSummary.taken}
              </p>
            </div>
            <div className="rounded-xl bg-white px-3.5 py-2.5">
              <p className="text-[13px] text-gray-500">Missed</p>
              <p className="tabular-nums mt-1 text-lg font-bold text-rose-600">
                {adherenceSummary.missed}
              </p>
            </div>
            <div className="rounded-xl bg-white px-3.5 py-2.5">
              <p className="text-[13px] text-gray-500">Upcoming</p>
              <p className="tabular-nums mt-1 text-lg font-bold text-[#6D28D9]">
                {adherenceSummary.upcoming}
              </p>
            </div>
          </div>
        </div>

        {/* Medications Table */}
        <div className="mt-5 overflow-x-auto">
          {patientMeds.length === 0 ? (
            <EmptyState
              title="No medications scheduled"
              description="Add a prescription to sync schedules directly with this patient's smart pill dispenser."
            />
          ) : (
            <table className="w-full min-w-[780px] border-collapse text-left">
              <thead>
                <tr className="border-b border-gray-100 text-[13px] font-semibold text-gray-500">
                  <th className="py-3 pr-3">Medication Name</th>
                  <th className="px-3 py-3">Dosage</th>
                  <th className="px-3 py-3">Frequency</th>
                  <th className="px-3 py-3">Scheduled Time</th>
                  <th className="px-3 py-3">Start Date</th>
                  <th className="px-3 py-3">End Date</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="py-3 pl-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-[14px]">
                {patientMeds.map((med) => (
                  <tr key={med.id} className="hover:bg-gray-50/70">
                    <td className="py-3.5 pr-3">
                      <p className="font-semibold text-gray-900">{med.name}</p>
                      <p className="text-[13px] text-gray-500">Slot {med.compartment}</p>
                    </td>
                    <td className="px-3 py-3.5 text-gray-700">{med.dosage}</td>
                    <td className="px-3 py-3.5 text-gray-700">{med.frequency}</td>
                    <td className="tabular-nums px-3 py-3.5 font-medium text-gray-900">
                      {med.scheduledTime}
                    </td>
                    <td className="tabular-nums px-3 py-3.5 text-gray-600">{med.startDate}</td>
                    <td className="tabular-nums px-3 py-3.5 text-gray-600">{med.endDate}</td>
                    <td className="px-3 py-3.5">
                      <StatusPill status={med.status} />
                    </td>
                    <td className="py-3.5 pl-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setHistoryMed(med)}
                          title="View medication history"
                          className="rounded-lg p-1.5 text-gray-500 transition-colors duration-150 hover:bg-violet-50 hover:text-[#6D28D9]"
                        >
                          <History className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingMed(med);
                            setMedModalOpen(true);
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
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* Connected Smart Pill Dispenser Monitoring */}
      <section className="rounded-2xl border border-gray-200/90 bg-white p-5 shadow-xs">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 pb-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-[18px] font-semibold text-gray-900">
                Smart Pill Dispenser ({dispenser.deviceId})
              </h2>
              <StatusPill status={dispenser.status} />
            </div>
            <p className="mt-0.5 text-[13px] text-gray-500">
              {dispenser.model} · Last communication: {dispenser.lastCommunication}
            </p>
          </div>
          <button
            type="button"
            onClick={handleSyncDispenser}
            disabled={syncing}
            className="inline-flex items-center gap-2 self-start rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-[13px] font-semibold text-gray-700 transition-colors duration-150 hover:border-[#6D28D9]/40 hover:text-[#6D28D9] disabled:opacity-50 sm:self-auto"
          >
            <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
            {syncing ? 'Syncing telemetry...' : 'Sync device'}
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Device Meta + Compartments */}
          <div className="space-y-4 lg:col-span-7">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-[#F8F9FC] px-4 py-3">
                <div className="flex items-center gap-2 text-[13px] text-gray-500">
                  {dispenser.status === 'Online' ? (
                    <Wifi className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <WifiOff className="h-4 w-4 text-rose-600" />
                  )}
                  <span>Signal Strength</span>
                </div>
                <p className="mt-1 text-[14px] font-semibold text-gray-900">
                  {dispenser.signalStrength}
                </p>
              </div>
              <div className="rounded-xl bg-[#F8F9FC] px-4 py-3">
                <div className="flex items-center gap-2 text-[13px] text-gray-500">
                  <Battery className="h-4 w-4 text-[#6D28D9]" />
                  <span>Backup Battery</span>
                </div>
                <p className="tabular-nums mt-1 text-[14px] font-semibold text-gray-900">
                  {dispenser.batteryLevel}%
                </p>
              </div>
              <div className="rounded-xl bg-[#F8F9FC] px-4 py-3">
                <div className="flex items-center gap-2 text-[13px] text-gray-500">
                  <Clock className="h-4 w-4 text-[#6D28D9]" />
                  <span>Next Dispensing</span>
                </div>
                <p className="tabular-nums mt-1 text-[14px] font-semibold text-gray-900">
                  {dispenser.nextScheduledTime}
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-[14px] font-semibold text-gray-900">
                Medication Compartment Status
              </h3>
              <div className="mt-2.5 divide-y divide-gray-100 rounded-xl border border-gray-100">
                {dispenser.compartments.map((comp) => {
                  const pct = Math.round((comp.pillsRemaining / comp.capacity) * 100);
                  return (
                    <div
                      key={comp.slot}
                      className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="text-[14px] font-medium text-gray-900">
                          Slot {comp.slot}: {comp.medicationName}
                        </p>
                        <p className="tabular-nums text-[13px] text-gray-500">
                          {comp.pillsRemaining} of {comp.capacity} pills remaining
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="h-2 w-24 overflow-hidden rounded-full bg-gray-100">
                          <div
                            className={`h-full rounded-full ${
                              comp.status === 'Low Stock'
                                ? 'bg-amber-500'
                                : comp.status === 'Unused'
                                  ? 'bg-gray-300'
                                  : 'bg-[#6D28D9]'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <StatusPill status={comp.status} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Dispensing History */}
          <div className="lg:col-span-5">
            <h3 className="text-[14px] font-semibold text-gray-900">Recent Dispensing History</h3>
            <div className="mt-2.5 divide-y divide-gray-100 rounded-xl border border-gray-100">
              {dispenser.dispensingHistory.map((evt) => (
                <div key={evt.id} className="px-4 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[14px] font-medium text-gray-900">{evt.medication}</span>
                    <StatusPill status={evt.status} />
                  </div>
                  <p className="mt-1 text-[13px] text-gray-600">{evt.note}</p>
                  <p className="tabular-nums mt-1 text-[12px] text-gray-400">{evt.time}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Modals */}
      <MedicationFormModal
        open={medModalOpen}
        initialData={editingMed}
        fixedPatientId={patient.id}
        onClose={() => {
          setMedModalOpen(false);
          setEditingMed(null);
        }}
        onSave={handleSaveMed}
      />

      <MedicationHistoryModal medication={historyMed} onClose={() => setHistoryMed(null)} />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete medication schedule?"
        message={
          deleteTarget
            ? `Remove ${deleteTarget.name} (${deleteTarget.dosage}) from ${patient.name}'s schedule and smart pill dispenser? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete medication"
        onConfirm={handleDeleteMed}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
