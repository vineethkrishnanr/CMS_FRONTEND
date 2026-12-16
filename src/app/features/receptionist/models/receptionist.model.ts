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