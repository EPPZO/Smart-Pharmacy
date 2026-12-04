import { X, Clock } from 'lucide-react';
import StatusPill from '../ui/StatusPill';

export default function MedicationHistoryModal({ medication, onClose }) {
  if (!medication) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="med-history-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-gray-100 pb-4">
          <div>
            <h2 id="med-history-title" className="text-[18px] font-semibold text-gray-900">
              {medication.name} ({medication.dosage})
            </h2>
            <p className="mt-0.5 text-[13px] text-gray-500">
              {medication.frequency} at {medication.scheduledTime} · Compartment {medication.compartment}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 transition-colors duration-150 hover:bg-gray-100 hover:text-gray-600"
            aria-label="Close history"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {medication.instructions ? (
          <div className="mt-4 rounded-xl bg-[#F6F7FB] px-4 py-3 text-[13px] text-gray-700">
            <span className="font-semibold text-gray-900">Instructions: </span>
            {medication.instructions}
          </div>
        ) : null}

        <div className="mt-5">
          <h3 className="text-[14px] font-semibold text-gray-900">Dispensing & Intake History</h3>
          {medication.history && medication.history.length > 0 ? (
            <ul className="mt-3 divide-y divide-gray-100 rounded-xl border border-gray-100">
              {medication.history.map((entry, idx) => (
                <li
                  key={`${entry.date}-${entry.time}-${idx}`}
                  className="flex items-center justify-between px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <Clock className="h-4 w-4 text-gray-400" />
                    <div>
                      <p className="tabular-nums text-[14px] font-medium text-gray-900">
                        {entry.date} at {entry.time}
                      </p>
                      <p className="text-[13px] text-gray-500">Source: {entry.recordedBy}</p>
                    </div>
                  </div>
                  <StatusPill status={entry.status} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-[13px] text-gray-500">No intake events logged yet.</p>
          )}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#6D28D9] px-4 py-2 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-[#5B21B6]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
