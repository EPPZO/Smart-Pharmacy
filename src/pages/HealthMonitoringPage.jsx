import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import StatusPill from '../components/ui/StatusPill';
import VitalsChartsPanel from '../components/health/VitalsChartsPanel';
import { LoadingState } from '../components/ui/StateViews';

export default function HealthMonitoringPage() {
  const { patients, loadingData } = useApp();
  const navigate = useNavigate();
  const [selectedPatientId, setSelectedPatientId] = useState('');

  useEffect(() => {
    if (!selectedPatientId && patients.length > 0) {
      setSelectedPatientId(patients[0].id);
    }
  }, [patients, selectedPatientId]);

  if (loadingData) {
    return <LoadingState label="Loading patient health telemetry..." />;
  }

  const selectedPatient = patients.find((p) => p.id === selectedPatientId) || patients[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[22px] font-bold tracking-tight text-gray-900">Health Monitoring</h1>
        <p className="mt-1 text-[14px] text-gray-500">
          Compare live sensor readings across your assigned patients and inspect individual trend charts.
        </p>
      </div>

      {/* Vitals Comparison Table */}
      <section className="rounded-2xl border border-gray-200/90 bg-white shadow-xs">
        <div className="border-b border-gray-100 p-5">
          <h2 className="text-[18px] font-semibold text-gray-900">Assigned Patient Vitals</h2>
          <p className="mt-0.5 text-[13px] text-gray-500">
            Select a row to load their multi-range vitals telemetry charts below.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left">
            <thead>
              <tr className="border-b border-gray-100 bg-[#F9FAFC] text-[13px] font-semibold text-gray-500">
                <th className="py-3.5 pr-3 pl-5">Patient</th>
                <th className="px-3 py-3.5">Heart Rate</th>
                <th className="px-3 py-3.5">Blood Pressure</th>
                <th className="px-3 py-3.5">SpO2</th>
                <th className="px-3 py-3.5">Temp</th>
                <th className="px-3 py-3.5">Glucose</th>
                <th className="px-3 py-3.5">Resp. Rate</th>
                <th className="px-3 py-3.5">Status</th>
                <th className="py-3.5 pr-5 pl-3 text-right">Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-[14px]">
              {patients.map((pt) => {
                const isSelected = selectedPatient?.id === pt.id;
                const { vitals } = pt;
                return (
                  <tr
                    key={pt.id}
                    onClick={() => setSelectedPatientId(pt.id)}
                    className={`cursor-pointer transition-colors duration-150 ${
                      isSelected ? 'bg-violet-50/70' : 'hover:bg-gray-50/80'
                    }`}
                  >
                    <td className="py-3.5 pr-3 pl-5">
                      <p className="font-semibold text-gray-900">{pt.name}</p>
                      <p className="tabular-nums text-[13px] text-gray-500">{pt.id}</p>
                    </td>
                    <td
                      className={`tabular-nums px-3 py-3.5 font-semibold ${
                        vitals.heartRate > 100 ? 'text-rose-600' : 'text-gray-900'
                      }`}
                    >
                      {vitals.heartRate} BPM
                    </td>
                    <td
                      className={`tabular-nums px-3 py-3.5 font-semibold ${
                        vitals.bloodPressure.systolic >= 145 ? 'text-rose-600' : 'text-gray-900'
                      }`}
                    >
                      {vitals.bloodPressure.systolic}/{vitals.bloodPressure.diastolic} mmHg
                    </td>
                    <td
                      className={`tabular-nums px-3 py-3.5 font-semibold ${
                        vitals.spo2 < 93 ? 'text-amber-700' : 'text-gray-900'
                      }`}
                    >
                      {vitals.spo2}%
                    </td>
                    <td className="tabular-nums px-3 py-3.5 text-gray-700">
                      {vitals.temperature.toFixed(1)} °C
                    </td>
                    <td
                      className={`tabular-nums px-3 py-3.5 ${
                        vitals.glucose >= 180 ? 'font-semibold text-amber-700' : 'text-gray-700'
                      }`}
                    >
                      {vitals.glucose} mg/dL
                    </td>
                    <td className="tabular-nums px-3 py-3.5 text-gray-700">
                      {vitals.respirationRate}/min
                    </td>
                    <td className="px-3 py-3.5">
                      <StatusPill status={pt.overallStatus} />
                    </td>
                    <td className="py-3.5 pr-5 pl-3 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/patients/${pt.id}`);
                        }}
                        className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#6D28D9] hover:text-[#5B21B6]"
                      >
                        Open
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {selectedPatient ? (
        <VitalsChartsPanel
          vitalsHistory={selectedPatient.vitalsHistory}
          patientName={selectedPatient.name}
        />
      ) : null}
    </div>
  );
}
