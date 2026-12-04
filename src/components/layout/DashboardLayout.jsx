import { useState, useMemo, useRef, useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Pill,
  Activity,
  Cpu,
  Bell,
  Settings,
  LogOut,
  Search,
  Menu,
  X,
  Calendar,
  HeartPulse,
  ChevronRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import StatusPill from '../ui/StatusPill';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/patients', label: 'My Patients', icon: Users },
  { to: '/medications', label: 'Medications', icon: Pill },
  { to: '/health-monitoring', label: 'Health Monitoring', icon: Activity },
  { to: '/dispensers', label: 'Smart Dispensers', icon: Cpu },
  { to: '/alerts', label: 'Alerts & Notifications', icon: Bell, showBadge: true },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function DashboardLayout() {
  const {
    doctor,
    patients,
    alerts,
    unreadAlertsCount,
    logout,
    markAlertRead,
    markAllAlertsRead,
  } = useApp();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const searchRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchFocused(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return patients
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q) ||
          p.dispenser.deviceId.toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [patients, searchQuery]);

  const formattedDate = useMemo(() => {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date());
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const recentAlerts = alerts.slice(0, 4);

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-white">
      <div className="flex h-16 items-center justify-between border-b border-gray-100 px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6D28D9] text-white shadow-sm">
            <HeartPulse className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold tracking-tight text-gray-900">MediPulse</span>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-gray-500 transition-colors duration-150 hover:bg-gray-100 lg:hidden"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[14px] font-medium transition-colors duration-150 ${
                  isActive
                    ? 'bg-violet-50 text-[#6D28D9]'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`
              }
            >
              <span className="flex items-center gap-3">
                <Icon className="h-[18px] w-[18px] shrink-0" />
                <span>{item.label}</span>
              </span>
              {item.showBadge && unreadAlertsCount > 0 ? (
                <span className="tabular-nums rounded-full bg-rose-600 px-2 py-0.5 text-[12px] font-semibold text-white">
                  {unreadAlertsCount}
                </span>
              ) : null}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-gray-100 p-3">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-[14px] font-medium text-gray-600 transition-colors duration-150 hover:bg-rose-50 hover:text-rose-700"
        >
          <LogOut className="h-[18px] w-[18px]" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F6F7FB] text-gray-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-gray-200/80 bg-white lg:fixed lg:inset-y-0 lg:left-0 lg:block">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-gray-900/40 backdrop-blur-[1px]"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-68 max-w-[82vw] border-r border-gray-200 bg-white shadow-xl">
            <SidebarContent />
          </aside>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-gray-200/80 bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl p-2 text-gray-600 transition-colors duration-150 hover:bg-gray-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Quick Patient Search */}
            <div ref={searchRef} className="relative w-full max-w-sm">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                placeholder="Search patients by name, ID, or device..."
                className="w-full rounded-xl border border-gray-200 bg-[#F6F7FB] py-2 pr-4 pl-10 text-[14px] text-gray-900 placeholder:text-gray-400 transition-colors duration-150 focus:border-[#6D28D9] focus:bg-white focus:outline-none"
              />
              {searchFocused && searchQuery.trim().length > 0 ? (
                <div className="absolute top-full right-0 left-0 mt-1.5 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
                  {searchResults.length > 0 ? (
                    <ul className="divide-y divide-gray-100">
                      {searchResults.map((patient) => (
                        <li key={patient.id}>
                          <button
                            type="button"
                            onClick={() => {
                              setSearchQuery('');
                              setSearchFocused(false);
                              navigate(`/patients/${patient.id}`);
                            }}
                            className="flex w-full items-center justify-between px-4 py-2.5 text-left transition-colors duration-150 hover:bg-violet-50/60"
                          >
                            <div>
                              <p className="text-[14px] font-medium text-gray-900">{patient.name}</p>
                              <p className="tabular-nums text-[13px] text-gray-500">
                                {patient.id} · {patient.dispenser.deviceId}
                              </p>
                            </div>
                            <StatusPill status={patient.overallStatus} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="px-4 py-3 text-[13px] text-gray-500">
                      No assigned patients match "{searchQuery}".
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3 sm:gap-4">
            <div className="hidden items-center gap-2 text-[13px] font-medium text-gray-500 md:flex">
              <Calendar className="h-4 w-4 text-gray-400" />
              <span>{formattedDate}</span>
            </div>

            {/* Notification Bell */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative rounded-xl border border-gray-200 bg-white p-2 text-gray-600 transition-colors duration-150 hover:bg-gray-50 hover:text-gray-900"
                aria-label="Open notifications"
              >
                <Bell className="h-[18px] w-[18px]" />
                {unreadAlertsCount > 0 ? (
                  <span className="absolute -top-1 -right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-rose-600 px-1 text-[11px] font-semibold text-white tabular-nums">
                    {unreadAlertsCount}
                  </span>
                ) : null}
              </button>

              {notifOpen ? (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl">
                  <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
                    <h3 className="text-[14px] font-semibold text-gray-900">Recent Alerts</h3>
                    <div className="flex items-center gap-3">
                      {unreadAlertsCount > 0 ? (
                        <button
                          type="button"
                          onClick={markAllAlertsRead}
                          className="text-[12px] font-medium text-gray-600 transition-colors duration-150 hover:text-[#6D28D9]"
                        >
                          Mark all read
                        </button>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          navigate('/alerts');
                        }}
                        className="flex items-center gap-1 text-[13px] font-medium text-[#6D28D9] hover:text-[#5B21B6]"
                      >
                        View all
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="max-h-80 divide-y divide-gray-100 overflow-y-auto">
                    {recentAlerts.length === 0 ? (
                      <p className="px-4 py-6 text-center text-[13px] text-gray-500">
                        No recent notifications.
                      </p>
                    ) : (
                      recentAlerts.map((alert) => (
                        <button
                          key={alert.id}
                          type="button"
                          onClick={() => {
                            markAlertRead(alert.id, true);
                            setNotifOpen(false);
                            navigate(`/patients/${alert.patientId}`);
                          }}
                          className={`block w-full px-4 py-3 text-left transition-colors duration-150 hover:bg-gray-50 ${
                            !alert.read ? 'bg-violet-50/40' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[13px] font-semibold text-gray-900">
                              {alert.patientName}
                            </span>
                            <StatusPill status={alert.severity} />
                          </div>
                          <p className="mt-1 line-clamp-2 text-[13px] text-gray-600">
                            {alert.title}
                          </p>
                          <p className="tabular-nums mt-1 text-[12px] text-gray-400">
                            {alert.timestamp}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              ) : null}
            </div>

            {/* Doctor Profile */}
            <div className="flex items-center gap-2.5 border-l border-gray-200 pl-3 sm:pl-4">
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold text-white"
                style={{ backgroundColor: doctor?.avatarBg || '#6D28D9' }}
              >
                {doctor?.initials || 'DR'}
              </div>
              <div className="hidden text-left sm:block">
                <p className="text-[14px] font-semibold leading-tight text-gray-900">
                  {doctor?.name}
                </p>
                <p className="text-[13px] leading-tight text-gray-500">{doctor?.specialty}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Outlet */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
