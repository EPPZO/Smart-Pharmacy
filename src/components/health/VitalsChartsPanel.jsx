import { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

const RANGES = [
  { key: '24h', label: 'Last 24 Hours' },
  { key: '7d', label: 'Last 7 Days' },
  { key: '30d', label: 'Last 30 Days' },
];

const tooltipStyle = {
  borderRadius: '12px',
  borderColor: '#E5E7EB',
  fontSize: '13px',
  boxShadow: '0 8px 24px rgba(17,24,39,0.08)',
};

export default function VitalsChartsPanel({ vitalsHistory, patientName }) {
  const [range, setRange] = useState('24h');
  const data = vitalsHistory?.[range] || [];

  return (
    <section className="rounded-2xl border border-gray-200/90 bg-white p-5 shadow-xs">
      <div className="flex flex-col justify-between gap-4 border-b border-gray-100 pb-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-[18px] font-semibold text-gray-900">Health Telemetry Trends</h2>
          <p className="mt-0.5 text-[13px] text-gray-500">
            Historical sensor readings for {patientName}.
          </p>
        </div>

        {/* Connected Segmented Control */}
        <div
          role="tablist"
          aria-label="Chart timeframe"
          className="inline-flex rounded-xl border border-gray-200 bg-[#F6F7FB] p-1"
        >
          {RANGES.map((item) => {
            const active = range === item.key;
            return (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setRange(item.key)}
                className={`rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors duration-150 ${
                  active
                    ? 'bg-[#6D28D9] text-white shadow-xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Heart Rate History */}
        <div className="rounded-xl bg-[#FAFBFD] p-4">
          <h3 className="text-[14px] font-semibold text-gray-900">Heart Rate History (BPM)</h3>
          <div className="mt-3 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="hrGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#7C3AED" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#6B7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis domain={['dataMin - 8', 'dataMax + 8']} tick={{ fill: '#6B7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="heartRate"
                  name="Heart Rate (BPM)"
                  stroke="#6D28D9"
                  strokeWidth={2.2}
                  fill="url(#hrGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Blood Pressure History */}
        <div className="rounded-xl bg-[#FAFBFD] p-4">
          <h3 className="text-[14px] font-semibold text-gray-900">Blood Pressure History (mmHg)</h3>
          <div className="mt-3 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#6B7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis domain={[55, 'dataMax + 12']} tick={{ fill: '#6B7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} iconType="circle" />
                <Line
                  type="monotone"
                  dataKey="systolic"
                  name="Systolic"
                  stroke="#6D28D9"
                  strokeWidth={2.2}
                  dot={{ r: 2.5 }}
                />
                <Line
                  type="monotone"
                  dataKey="diastolic"
                  name="Diastolic"
                  stroke="#0EA5E9"
                  strokeWidth={2.2}
                  dot={{ r: 2.5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Blood Oxygen History */}
        <div className="rounded-xl bg-[#FAFBFD] p-4">
          <h3 className="text-[14px] font-semibold text-gray-900">Blood Oxygen History (SpO2 %)</h3>
          <div className="mt-3 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="spo2Grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#059669" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#059669" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#6B7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis domain={[86, 100]} tick={{ fill: '#6B7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="spo2"
                  name="SpO2 (%)"
                  stroke="#059669"
                  strokeWidth={2.2}
                  fill="url(#spo2Grad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Body Temperature History */}
        <div className="rounded-xl bg-[#FAFBFD] p-4">
          <h3 className="text-[14px] font-semibold text-gray-900">Body Temperature History (°C)</h3>
          <div className="mt-3 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#6B7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis domain={[35.5, 38.5]} tick={{ fill: '#6B7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line
                  type="monotone"
                  dataKey="temperature"
                  name="Temperature (°C)"
                  stroke="#D97706"
                  strokeWidth={2.2}
                  dot={{ r: 2.5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
}
