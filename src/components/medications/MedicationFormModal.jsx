import { useState, useEffect } from 'react';
import { X } from 'lucide-react';

const EMPTY_FORM = {
  patientId: '',
  name: '',
  dosage: '',
  frequency: 'Once daily',
  scheduledTime: '08:00',
  startDate: '2026-12-04',
  endDate: '2027-06-04',
  status: 'Upcoming',
  compartment: 'A1',
  instructions: '',
};

export default function MedicationFormModal({
  open,
  initialData,
  fixedPatientId,
  patients = [],
  onClose,
  onSave,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      if (initialData) {
        setForm({
          patientId: initialData.patientId || fixedPatientId || patients[0]?.id || '',
          name: initialData.name || '',
          dosage: initialData.dosage || '',
          frequency: initialData.frequency || 'Once daily',
          scheduledTime: initialData.scheduledTime || '08:00',
          startDate: initialData.startDate || '2026-12-04',
          endDate: initialData.endDate || '2027-06-04',
          status: initialData.status || 'Upcoming',
          compartment: initialData.compartment || 'A1',
          instructions: initialData.instructions || '',
        });
      } else {
        setForm({
          ...EMPTY_FORM,
          patientId: fixedPatientId || patients[0]?.id || '',
        });
      }
      setErrors({});
    }
  }, [open, initialData, fixedPatientId, patients]);

  if (!open) return null;

  const validate = () => {
    const nextErrors = {};
    if (!form.patientId) nextErrors.patientId = 'Select a patient.';
    if (!form.name.trim()) nextErrors.name = 'Medication name is required.';
    if (!form.dosage.trim()) nextErrors.dosage = 'Dosage is required (e.g., 10 mg).';
    if (!form.scheduledTime) nextErrors.scheduledTime = 'Scheduled time is required.';
    if (!form.startDate) nextErrors.startDate = 'Start date is required.';
    if (!form.endDate) nextErrors.endDate = 'End date is required.';
    if (form.startDate && form.endDate && form.endDate < form.startDate) {
      nextErrors.endDate = 'End date cannot be before start date.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      await onSave(form);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="med-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-gray-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <h2 id="med-modal-title" className="text-[18px] font-semibold text-gray-900">
            {initialData ? 'Edit Medication' : 'Add New Medication'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 transition-colors duration-150 hover:bg-gray-100 hover:text-gray-600"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          {!fixedPatientId ? (
            <div>
              <label className="block text-[13px] font-medium text-gray-700">Patient</label>
              <select
                value={form.patientId}
                onChange={(e) => updateField('patientId', e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-[14px] text-gray-900 focus:border-[#6D28D9] focus:outline-none"
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.id})
                  </option>
                ))}
              </select>
              {errors.patientId ? (
                <p className="mt-1 text-[13px] text-rose-600">{errors.patientId}</p>
              ) : null}
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-[13px] font-medium text-gray-700">Medication name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="e.g., Lisinopril"
                className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2 text-[14px] text-gray-900 focus:border-[#6D28D9] focus:outline-none"
              />
              {errors.name ? <p className="mt-1 text-[13px] text-rose-600">{errors.name}</p> : null}
            </div>

            <div>
              <label className="block text-[13px] font-medium text-gray-700">Dosage</label>
              <input
                type="text"
                value={form.dosage}
                onChange={(e) => updateField('dosage', e.target.value)}
                placeholder="e.g., 10 mg"
                className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2 text-[14px] text-gray-900 focus:border-[#6D28D9] focus:outline-none"
              />
              {errors.dosage ? (
                <p className="mt-1 text-[13px] text-rose-600">{errors.dosage}</p>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-[13px] font-medium text-gray-700">Frequency</label>
              <select
                value={form.frequency}
                onChange={(e) => updateField('frequency', e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-[14px] text-gray-900 focus:border-[#6D28D9] focus:outline-none"
              >
                <option value="Once daily">Once daily</option>
                <option value="Twice daily">Twice daily</option>
                <option value="Three times daily">Three times daily</option>
                <option value="Weekly">Weekly</option>
              </select>
            </div>

            <div>
              <label className="block text-[13px] font-medium text-gray-700">Scheduled time</label>
              <input
                type="time"
                value={form.scheduledTime}
                onChange={(e) => updateField('scheduledTime', e.target.value)}
                className="tabular-nums mt-1.5 w-full rounded-xl border border-gray-200 px-3 py-2 text-[14px] text-gray-900 focus:border-[#6D28D9] focus:outline-none"
              />
              {errors.scheduledTime ? (
                <p className="mt-1 text-[13px] text-rose-600">{errors.scheduledTime}</p>
              ) : null}
            </div>

            <div>
              <label className="block text-[13px] font-medium text-gray-700">Compartment</label>
              <select
                value={form.compartment}
                onChange={(e) => updateField('compartment', e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-[14px] text-gray-900 focus:border-[#6D28D9] focus:outline-none"
              >
                <option value="A1">Slot A1</option>
                <option value="A2">Slot A2</option>
                <option value="B1">Slot B1</option>
                <option value="B2">Slot B2</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-[13px] font-medium text-gray-700">Start date</label>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => updateField('startDate', e.target.value)}
                className="tabular-nums mt-1.5 w-full rounded-xl border border-gray-200 px-3 py-2 text-[14px] text-gray-900 focus:border-[#6D28D9] focus:outline-none"
              />
              {errors.startDate ? (
                <p className="mt-1 text-[13px] text-rose-600">{errors.startDate}</p>
              ) : null}
            </div>

            <div>
              <label className="block text-[13px] font-medium text-gray-700">End date</label>
              <input
                type="date"
                value={form.endDate}
                onChange={(e) => updateField('endDate', e.target.value)}
                className="tabular-nums mt-1.5 w-full rounded-xl border border-gray-200 px-3 py-2 text-[14px] text-gray-900 focus:border-[#6D28D9] focus:outline-none"
              />
              {errors.endDate ? (
                <p className="mt-1 text-[13px] text-rose-600">{errors.endDate}</p>
              ) : null}
            </div>

            <div>
              <label className="block text-[13px] font-medium text-gray-700">Status</label>
              <select
                value={form.status}
                onChange={(e) => updateField('status', e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-[14px] text-gray-900 focus:border-[#6D28D9] focus:outline-none"
              >
                <option value="Upcoming">Upcoming</option>
                <option value="Taken">Taken</option>
                <option value="Missed">Missed</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[13px] font-medium text-gray-700">
              Administration instructions
            </label>
            <textarea
              rows={2}
              value={form.instructions}
              onChange={(e) => updateField('instructions', e.target.value)}
              placeholder="Optional clinical instructions for patient or caregiver..."
              className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2 text-[14px] text-gray-900 focus:border-[#6D28D9] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-gray-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-[14px] font-medium text-gray-700 transition-colors duration-150 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#6D28D9] px-4 py-2 text-[14px] font-semibold text-white transition-colors duration-150 hover:bg-[#5B21B6] disabled:opacity-60"
            >
              {saving ? 'Saving...' : initialData ? 'Save changes' : 'Add medication'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
