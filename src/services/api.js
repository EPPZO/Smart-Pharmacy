import {
  INITIAL_DOCTORS,
  INITIAL_PATIENTS,
  INITIAL_MEDICATIONS,
  INITIAL_ALERTS,
  WEEKLY_ADHERENCE_SERIES,
  DEFAULT_ALERT_THRESHOLDS,
  generateVitalsHistory,
} from '../data/mockData';

// In-memory store simulating a backend database.
// Replace individual methods with fetch/axios calls when connecting a real API.
let patientsStore = INITIAL_PATIENTS.map((p) => ({
  ...p,
  vitalsHistory: generateVitalsHistory(p.seed, p.vitals),
}));
let medicationsStore = [...INITIAL_MEDICATIONS];
let alertsStore = [...INITIAL_ALERTS];
let thresholdsStore = { ...DEFAULT_ALERT_THRESHOLDS };

const simulateLatency = (ms = 140) => new Promise((resolve) => setTimeout(resolve, ms));

export const authApi = {
  async login({ email, password }) {
    await simulateLatency(220);
    const normalizedEmail = email.trim().toLowerCase();
    const doctor = INITIAL_DOCTORS.find(
      (doc) => doc.email.toLowerCase() === normalizedEmail && doc.password === password
    );

    if (!doctor) {
      throw new Error('Invalid email or password. Please verify your clinical credentials.');
    }

    const { password: _removed, ...safeDoctor } = doctor;
    return {
      doctor: safeDoctor,
      token: `mock-jwt-${safeDoctor.id}-${Date.now()}`,
    };
  },

  getDemoDoctors() {
    return INITIAL_DOCTORS.map(({ password, ...rest }) => ({
      ...rest,
      demoPassword: password,
    }));
  },
};

export const clinicalApi = {
  async getPatientsForDoctor(doctorId) {
    await simulateLatency();
    return patientsStore.filter((p) => p.doctorId === doctorId);
  },

  async getPatientById(patientId, doctorId) {
    await simulateLatency();
    const patient = patientsStore.find((p) => p.id === patientId && p.doctorId === doctorId);
    if (!patient) {
      throw new Error('Patient not found or you do not have access to this record.');
    }
    return patient;
  },

  async getMedicationsForDoctor(doctorId) {
    await simulateLatency();
    const allowedIds = new Set(
      patientsStore.filter((p) => p.doctorId === doctorId).map((p) => p.id)
    );
    return medicationsStore.filter((m) => allowedIds.has(m.patientId));
  },

  async addMedication(medicationInput) {
    await simulateLatency(160);
    const newMed = {
      ...medicationInput,
      id: `MED-${Math.floor(300 + Math.random() * 699)}`,
      history: [
        {
          date: new Date().toISOString().slice(0, 10),
          time: medicationInput.scheduledTime,
          status: medicationInput.status,
          recordedBy: 'Doctor Entry',
        },
      ],
    };
    medicationsStore = [newMed, ...medicationsStore];
    return newMed;
  },

  async updateMedication(medId, updates) {
    await simulateLatency(150);
    let updatedMed = null;
    medicationsStore = medicationsStore.map((med) => {
      if (med.id === medId) {
        updatedMed = { ...med, ...updates };
        return updatedMed;
      }
      return med;
    });
    if (!updatedMed) throw new Error('Medication record not found.');
    return updatedMed;
  },

  async deleteMedication(medId) {
    await simulateLatency(150);
    medicationsStore = medicationsStore.filter((med) => med.id !== medId);
    return { deletedId: medId };
  },

  async getAlertsForDoctor(doctorId) {
    await simulateLatency();
    return alertsStore.filter((a) => a.doctorId === doctorId);
  },

  async markAlertRead(alertId, read = true) {
    await simulateLatency(80);
    alertsStore = alertsStore.map((a) => (a.id === alertId ? { ...a, read } : a));
    return alertsStore.find((a) => a.id === alertId);
  },

  async markAllAlertsRead(doctorId) {
    await simulateLatency(100);
    alertsStore = alertsStore.map((a) =>
      a.doctorId === doctorId ? { ...a, read: true } : a
    );
    return alertsStore.filter((a) => a.doctorId === doctorId);
  },

  async syncDispenser(patientId) {
    await simulateLatency(300);
    let updatedPatient = null;
    patientsStore = patientsStore.map((p) => {
      if (p.id === patientId) {
        updatedPatient = {
          ...p,
          dispenser: {
            ...p.dispenser,
            lastCommunication: 'Just now',
          },
        };
        return updatedPatient;
      }
      return p;
    });
    return updatedPatient;
  },

  async getWeeklyAdherence(doctorId) {
    await simulateLatency(80);
    return WEEKLY_ADHERENCE_SERIES[doctorId] || [];
  },

  async getAlertThresholds() {
    await simulateLatency(60);
    return { ...thresholdsStore };
  },

  async saveAlertThresholds(nextThresholds) {
    await simulateLatency(160);
    thresholdsStore = { ...thresholdsStore, ...nextThresholds };
    return { ...thresholdsStore };
  },
};
