export interface Patient {
  patient_id: number;
  name: string;
  dob: string; // YYYY-MM-DD
  gender: string;
  phone: string;
  address: string;
  email: string;
  blood_group: string;
  created_at: string;
}

// What we send when registering or editing: the id and creation time come from Django
export type PatientInput = Omit<Patient, 'patient_id' | 'created_at'>;

export interface Doctor {
  id: number;
  name: string;
  consultation_fee: string;
}

export type AppointmentStatus = 'PENDING_PAYMENT' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';

export interface Appointment {
  appointment_id: number;
  patient: number;
  patient_name: string;
  doctor: number;
  doctor_name: string;
  date: string; // YYYY-MM-DD
  start_time: string; // HH:MM:SS
  appointment_type: string;
  reason: string;
  status: AppointmentStatus;
  consultation_bill_id: number | null;
  consultation_bill_status: string | null;
  token_number: number | null;
  created_at: string;
}

export interface AppointmentInput {
  patient: number;
  doctor: number;
  date: string;
  start_time: string;
  appointment_type: string;
  reason: string;
}

export interface AppointmentFilters {
  date?: string;
  doctor?: string;
  status?: string;
}

export interface Slot {
  start_time: string;
  end_time: string;
  available: boolean;
}

export interface Availability {
  doctor: number;
  doctor_name: string;
  consultation_fee: string;
  date: string;
  weekday: string;
  working: boolean;
  slots: Slot[];
  available_count: number;
}

// How each status is written and coloured on screen
export const STATUS_DISPLAY: Record<
  AppointmentStatus,
  { label: string; tone: 'success' | 'danger' | 'warning' | 'info' | 'neutral' }
> = {
  PENDING_PAYMENT: { label: 'Pending payment', tone: 'warning' },
  CONFIRMED: { label: 'Confirmed', tone: 'info' },
  COMPLETED: { label: 'Completed', tone: 'success' },
  CANCELLED: { label: 'Cancelled', tone: 'neutral' },
};