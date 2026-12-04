import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { authApi, clinicalApi } from '../services/api';
import { DEFAULT_ALERT_THRESHOLDS } from '../data/mockData';

const AppContext = createContext(null);

const SESSION_KEY = 'medipulse_session_v1';

function loadStoredDoctor() {
  try {
    const local = localStorage.getItem(SESSION_KEY);
    if (local) return JSON.parse(local);
    const session = sessionStorage.getItem(SESSION_KEY);
    if (session) return JSON.parse(session);
  } catch {
    return null;
  }
  return null;
}

export function AppProvider({ children }) {
  const [doctor, setDoctor] = useState(loadStoredDoctor);
  const [patients, setPatients] = useState([]);
  const [medications, setMedications] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [weeklyAdherence, setWeeklyAdherence] = useState([]);
  const [thresholds, setThresholds] = useState(DEFAULT_ALERT_THRESHOLDS);
  const [loadingData, setLoadingData] = useState(false);

  const loadDoctorWorkspace = useCallback(async (doctorId) => {
    setLoadingData(true);
    try {
      const [pts, meds, alts, adherence, savedThresholds] = await Promise.all([
        clinicalApi.getPatientsForDoctor(doctorId),
        clinicalApi.getMedicationsForDoctor(doctorId),
        clinicalApi.getAlertsForDoctor(doctorId),
        clinicalApi.getWeeklyAdherence(doctorId),
        clinicalApi.getAlertThresholds(),
      ]);
      setPatients(pts);
      setMedications(meds);
      setAlerts(alts);
      setWeeklyAdherence(adherence);
      setThresholds(savedThresholds);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (doctor?.id) {
      loadDoctorWorkspace(doctor.id);
    } else {
      setPatients([]);
      setMedications([]);
      setAlerts([]);
      setWeeklyAdherence([]);
    }
  }, [doctor, loadDoctorWorkspace]);

  const login = async ({ email, password, rememberMe }) => {
    const result = await authApi.login({ email, password });
    setDoctor(result.doctor);
    if (rememberMe) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(result.doctor));
      sessionStorage.removeItem(SESSION_KEY);
    } else {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(result.doctor));
      localStorage.removeItem(SESSION_KEY);
    }
    return result.doctor;
  };

  const logout = () => {
    setDoctor(null);
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
  };

  const addMedication = async (medInput) => {
    const created = await clinicalApi.addMedication(medInput);
    setMedications((prev) => [created, ...prev]);
    return created;
  };

  const updateMedication = async (medId, updates) => {
    const updated = await clinicalApi.updateMedication(medId, updates);
    setMedications((prev) => prev.map((m) => (m.id === medId ? updated : m)));
    return updated;
  };

  const deleteMedication = async (medId) => {
    await clinicalApi.deleteMedication(medId);
    setMedications((prev) => prev.filter((m) => m.id !== medId));
  };

  const markAlertRead = async (alertId, read = true) => {
    await clinicalApi.markAlertRead(alertId, read);
    setAlerts((prev) => prev.map((a) => (a.id === alertId ? { ...a, read } : a)));
  };

  const markAllAlertsRead = async () => {
    if (!doctor?.id) return;
    await clinicalApi.markAllAlertsRead(doctor.id);
    setAlerts((prev) => prev.map((a) => ({ ...a, read: true })));
  };

  const syncDispenser = async (patientId) => {
    const updated = await clinicalApi.syncDispenser(patientId);
    if (updated) {
      setPatients((prev) => prev.map((p) => (p.id === patientId ? updated : p)));
    }
    return updated;
  };

  const saveThresholds = async (nextThresholds) => {
    const saved = await clinicalApi.saveAlertThresholds(nextThresholds);
    setThresholds(saved);
    return saved;
  };

  const unreadAlertsCount = alerts.filter((a) => !a.read).length;

  return (
    <AppContext.Provider
      value={{
        doctor,
        patients,
        medications,
        alerts,
        weeklyAdherence,
        thresholds,
        loadingData,
        unreadAlertsCount,
        login,
        logout,
        addMedication,
        updateMedication,
        deleteMedication,
        markAlertRead,
        markAllAlertsRead,
        syncDispenser,
        saveThresholds,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
