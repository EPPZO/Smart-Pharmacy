import { useState, useEffect } from 'react';
import { Save, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function SettingsPage() {
  const { doctor, thresholds, saveThresholds } = useApp();
  const [form, setForm] = useState(thresholds);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setForm(thresholds);
  }, [thresholds]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);
    try {
      await saveThresholds({
        ...form,
        heartRateMin: Number(form.heartRateMin),
        heartRateMax: Number(form.heartRateMax),
        systolicMax: Number(form.systolicMax),
        diastolicMax: Number(form.diastolicMax),
        spo2Min: Number(form.spo2Min),
        temperatureMax: Number(form.temperatureMax),
        lowStockPills: Number(form.lowStockPills),
      });
      setSavedNotice(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[22px] font-bold tracking-tight text-gray-900">Settings</h1>
        <p className="mt-1 text-[14px] text-gray-500">
          Review your physician profile and customize remote patient alert thresholds.
        </p>
      </div>

      {/* Doctor Profile Card */}
      <section className="rounded-2xl border border-gray-200/90 bg-white p-6 shadow-xs">
        <h2 className="text-[18px] font-semibold text-gray-900">Physician Profile</h2>
        <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-center">
          <div
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-xl font-bold text-white"
            style={{ backgroundColor: doctor?.avatarBg || '#6D28D9' }}
          >
            {doctor?.initials}
          </div>
          <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <p className="text-[13px] text-gray-500">Full Name</p>
              <p className="mt-0.5 text-[14px] font-semibold text-gray-900">{doctor?.name}</p>
            </div>
            <div>
              <p className="text-[13px] text-gray-500">Specialty & Department</p>
              <p className="mt-0.5 text-[14px] font-semibold text-gray-900">{doctor?.specialty}</p>
              <p className="text-[13px] text-gray-500">{doctor?.department}</p>
            </div>
            <div>
              <p className="text-[13px] text-gray-500">Clinical Contact</p>
              <p className="mt-0.5 text-[14px] font-semibold text-gray-900">{doctor?.email}</p>
              <p className="tabular-nums text-[13px] text-gray-500">{doctor?.phone}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Alert Threshold Configuration */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-gray-200/90 bg-white p-6 shadow-xs"
      >
        <div className="border-b border-gray-100 pb-4">
          <h2 className="text-[18px] font-semibold text-gray-900">
            Configurable Monitoring Thresholds
          </h2>
          <p className="mt-1 text-[13px] text-gray-500">
            Adjust when remote telemetry and smart dispenser events generate alerts. Threshold alerts assist monitoring and do not replace clinical diagnosis.
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="block text-[13px] font-medium text-gray-700">
              Minimum Heart Rate (BPM)
            </label>
            <input
              type="number"
              value={form.heartRateMin}
              onChange={(e) => setForm((p) => ({ ...p, heartRateMin: e.target.value }))}
              className="tabular-nums mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2 text-[14px] text-gray-900 focus:border-[#6D28D9] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-gray-700">
              Maximum Heart Rate (BPM)
            </label>
            <input
              type="number"
              value={form.heartRateMax}
              onChange={(e) => setForm((p) => ({ ...p, heartRateMax: e.target.value }))}
              className="tabular-nums mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2 text-[14px] text-gray-900 focus:border-[#6D28D9] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-gray-700">
              Maximum Systolic BP (mmHg)
            </label>
            <input
              type="number"
              value={form.systolicMax}
              onChange={(e) => setForm((p) => ({ ...p, systolicMax: e.target.value }))}
              className="tabular-nums mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2 text-[14px] text-gray-900 focus:border-[#6D28D9] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-gray-700">
              Maximum Diastolic BP (mmHg)
            </label>
            <input
              type="number"
              value={form.diastolicMax}
              onChange={(e) => setForm((p) => ({ ...p, diastolicMax: e.target.value }))}
              className="tabular-nums mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2 text-[14px] text-gray-900 focus:border-[#6D28D9] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-gray-700">
              Minimum Blood Oxygen (SpO2 %)
            </label>
            <input
              type="number"
              value={form.spo2Min}
              onChange={(e) => setForm((p) => ({ ...p, spo2Min: e.target.value }))}
              className="tabular-nums mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2 text-[14px] text-gray-900 focus:border-[#6D28D9] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-gray-700">
              Low Stock Pill Warning Count
            </label>
            <input
              type="number"
              value={form.lowStockPills}
              onChange={(e) => setForm((p) => ({ ...p, lowStockPills: e.target.value }))}
              className="tabular-nums mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-2 text-[14px] text-gray-900 focus:border-[#6D28D9] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-6 space-y-3 border-t border-gray-100 pt-5">
          <h3 className="text-[14px] font-semibold text-gray-900">Notification Channels</h3>
          <label className="flex cursor-pointer items-center gap-3 text-[14px] text-gray-700">
            <input
              type="checkbox"
              checked={form.notifyMissedDose}
              onChange={(e) => setForm((p) => ({ ...p, notifyMissedDose: e.target.checked }))}
              className="h-4 w-4 rounded border-gray-300 accent-[#6D28D9]"
            />
            Notify when a scheduled smart dispenser dose is missed
          </label>
          <label className="flex cursor-pointer items-center gap-3 text-[14px] text-gray-700">
            <input
              type="checkbox"
              checked={form.notifyDispenserOffline}
              onChange={(e) =>
                setForm((p) => ({ ...p, notifyDispenserOffline: e.target.checked }))
              }
              className="h-4 w-4 rounded border-gray-300 accent-[#6D28D9]"
            />
            Notify when a smart pill dispenser loses connectivity for more than 30 minutes
          </label>
          <label className="flex cursor-pointer items-center gap-3 text-[14px] text-gray-700">
            <input
              type="checkbox"
              checked={form.notifyEmail}
              onChange={(e) => setForm((p) => ({ ...p, notifyEmail: e.target.checked }))}
              className="h-4 w-4 rounded border-gray-300 accent-[#6D28D9]"
            />
            Send daily adherence summary to clinical email
          </label>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 pt-5">
          {savedNotice ? (
            <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              Monitoring thresholds saved.
            </span>
          ) : (
            <span />
          )}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#6D28D9] px-5 py-2.5 text-[14px] font-semibold text-white transition-colors duration-150 hover:bg-[#5B21B6] disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save threshold settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
