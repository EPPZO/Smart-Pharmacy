import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  UserCheck,
  Pill,
  AlertTriangle,
  ArrowUpRight,
  Cpu,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useApp } from '../context/AppContext';
import PatientsTable from '../components/patients/PatientsTable';
import StatusPill from '../components/ui/StatusPill';
import { LoadingState } from '../components/ui/StateViews';

export default function DashboardPage() {
  const { doctor, patients, medications, alerts, weeklyAdherence, loadingData } = useApp();
  const navigate = useNavigate();

  const stats = useMemo(() => {
    const totalPatients = patients.length;
    const activePatients = patients.filter((p) => p.active).length;
    const missedMeds = medications.filter((m) => m.status === 'Missed').length;
    const criticalAlerts = alerts.filter((a) => a.severity === 'Critical' && !a.read).length;
    const onlineDispensers = patients.filter((p) => p.dispenser.status === 'Online').length;
    const avgAdherence =
      totalPatients > 0
        ? Math.round(patients.reduce((acc, p) => acc + p.adherenceRate, 0) / totalPatients)
        : 0;

    return {
      totalPatients,
      activePatients,
      missedMeds,
      criticalAlerts,
      onlineDispensers,
      avgAdherence,
    };
  }, [patients, medications, alerts]);

  const priorityAlerts = useMemo(() => {
    return alerts
      .filter((a) => a.severity === 'Critical' || a.severity === 'Warning')
      .slice(0, 4);
  }, [alerts]);

  if (loadingData) {
    return <LoadingState label="Loading clinical dashboard..." />;
  }

  const statCards = [
    {
      label: 'Total Patients',
      value: stats.totalPatients,
      helper: `Assigned to ${doctor?.name}`,
      icon: Users,
      iconClass: 'bg-violet-50 text-[#6D28D9]',
    },
    {
      label: 'Active Patients',
      value: stats.activePatients,
      helper: `${stats.onlineDispensers} of ${stats.totalPatients} dispensers online`,
      icon: UserCheck,
      iconClass: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Missed Medications',
      value: stats.missedMeds,
      helper: `${stats.avgAdherence}% average adherence`,
      icon: Pill,
      iconClass: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Critical Health Alerts',
      value: stats.criticalAlerts,
      helper: 'Unread priority escalations',
      icon: AlertTriangle,
      iconClass: 'bg-rose-50 text-rose-600',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-gray-900">
            Clinical Monitoring Dashboard
          </h1>
          <p className="mt-1 text-[14px] text-gray-500">
            Overview of assigned elderly patients, daily pill dispenser activity, and health readings.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/dispensers')}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-gray-200 bg-white px-4 py-2 text-[13px] font-semibold text-gray-700 transition-colors duration-150 hover:border-[#6D28D9]/40 hover:text-[#6D28D9] sm:self-auto"
        >
          <Cpu className="h-4 w-4 text-[#6D28D9]" />
          Inspect Smart Dispensers
        </button>
      </div>

      {/* KPI Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-gray-200/90 bg-white p-5 shadow-xs transition-transform duration-150 hover:-translate-y-0.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[13px] font-medium text-gray-500">{card.label}</p>
                  <p className="tabular-nums mt-2 text-[30px] font-bold leading-none tracking-tight text-gray-900">
                    {card.value}
                  </p>
                </div>
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${card.iconClass}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-[13px] text-gray-500">{card.helper}</p>
            </div>
          );
        })}
      </section>

      {/* Analytics + Priority Alerts Row */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* 7-Day Adherence Chart */}
        <div className="rounded-2xl border border-gray-200/90 bg-white p-5 shadow-xs xl:col-span-8">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-[18px] font-semibold text-gray-900">
                Weekly Medication Adherence
              </h2>
              <p className="mt-0.5 text-[13px] text-gray-500">
                Confirmed taken doses compared with missed schedules across your assigned patients.
              </p>
            </div>
            <div className="tabular-nums text-[14px] font-semibold text-[#6D28D9]">
              {stats.avgAdherence}% overall adherence
            </div>
          </div>

          <div className="mt-5 h-68 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyAdherence} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ECEEF4" vertical={false} />
                <XAxis
                  dataKey="day"
                  tick={{ fill: '#6B7280', fontSize: 13 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#6B7280', fontSize: 13 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    borderColor: '#E5E7EB',
                    fontSize: '13px',
                    boxShadow: '0 8px 24px rgba(17,24,39,0.08)',
                  }}
                />
                <Legend
                  wrapperStyle={{ fontSize: '13px', paddingTop: '8px' }}
                  iconType="circle"
                />
                <Bar
                  dataKey="taken"
                  name="Taken doses"
                  fill="#7C3AED"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={32}
                />
                <Bar
                  dataKey="missed"
                  name="Missed doses"
                  fill="#F43F5E"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={32}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Priority Alerts Feed */}
        <div className="flex flex-col rounded-2xl border border-gray-200/90 bg-white p-5 shadow-xs xl:col-span-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[18px] font-semibold text-gray-900">Priority Alerts</h2>
            <button
              type="button"
              onClick={() => navigate('/alerts')}
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#6D28D9] transition-colors duration-150 hover:text-[#5B21B6]"
            >
              All alerts
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 flex-1 divide-y divide-gray-100">
            {priorityAlerts.map((alert) => (
              <button
                key={alert.id}
                type="button"
                onClick={() => navigate(`/patients/${alert.patientId}`)}
                className="block w-full py-3 text-left transition-colors duration-150 first:pt-0 last:pb-0 hover:bg-gray-50/70"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[14px] font-semibold text-gray-900">
                    {alert.patientName}
                  </span>
                  <StatusPill status={alert.severity} />
                </div>
                <p className="mt-1 text-[13px] text-gray-600">{alert.title}</p>
                <div className="mt-1.5 flex items-center justify-between text-[13px] text-gray-400">
                  <span className="tabular-nums font-medium text-gray-700">{alert.metricValue}</span>
                  <span className="tabular-nums">{alert.timestamp}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Patients Overview Table */}
      <PatientsTable patients={patients} title="Patients Overview" defaultPageSize={4} />
    </div>
  );
}
