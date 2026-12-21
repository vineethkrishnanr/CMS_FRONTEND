export interface PatientSummary {
    patient_id: number;
    name: string;
    dob: string; // YYYY-MM-DD
    gender: string;
    phone: string;
    blood_group: string;
}

export interface QueueItem {
    token_id: number;
    token_number: number;
    token_date: string;
    status: string; // WAITING | IN_PROGRESS | COMPLETED
    appointment_id: number;
    patient: PatientSummary;
    appointment_type: string;
    reason: string;
    start_time: string; // HH:MM:SS
    appointment_status: string;
    consultation_id: number | null; // null = consultation not started yet
}

export type PrescriptionStatus = 'PRESCRIBED' | 'PARTIALLY_DISPENSED' | 'DISPENSED' | 'CANCELLED';

export interface PrescriptionItem {
    prescription_item_id: number;
    consultation: number;
    medicine: number;
    medicine_name: string;
    strength: string;
    dosage_form: string;
    dosage: string;
    frequency: string;
    duration: string;
    quantity: number;
    instructions: string;
    status: PrescriptionStatus;
}

export interface PrescriptionInput {
    consultation: number;
    medicine: number;
    dosage: string;
    frequency: string;
    duration: string;
    quantity: number;
    instructions: string;
}

export type LabPriority = 'ROUTINE' | 'URGENT' | 'STAT';

export interface LabResultView {
    result_value: string;
    unit: string;
    reference_range: string;
    flag: string;
    remarks: string;
    verified_at: string;
}

export interface LabOrder {
    lab_order_id: number;
    consultation: number;
    test: number;
    test_code: string;
    test_name: string;
    price: string;
    patient: number;
    patient_name: string;
    priority: LabPriority;
    status: string; // ORDERED | CANCELLED | ...
    ordered_at: string;
    result: LabResultView | null; // null until the lab verifies it
}

export interface LabOrderInput {
    consultation: number;
    test: number;
    priority: LabPriority;
}

export interface Consultation {
    consultation_id: number;
    appointment: number;
    appointment_date: string;
    patient: PatientSummary;
    chief_complaint: string;
    examination: string;
    diagnosis: string;
    treatment_plan: string;
    follow_up_date: string | null;
    finalized: boolean;
    prescription_items: PrescriptionItem[];
    lab_orders: LabOrder[];
}

// What we send when editing the notes (PATCH)
export interface ConsultationNotes {
    chief_complaint: string;
    examination: string;
    diagnosis: string;
    treatment_plan: string;
    follow_up_date: string | null;
}

export interface ConsultationFilters {
    patient?: string;
    finalized?: string;
    date?: string;
}

export interface PatientHistory {
    patient: PatientSummary;
    consultations: Consultation[];
}

// Read-only catalogues the doctor picks from
export interface Medicine {
    medicine_id: number;
    medicine_name: string;
    generic_name: string;
    strength: string;
    dosage_form: string;
    unit_price: string;
    is_active: boolean;
    total_stock: number;
}

export interface LabTest {
    test_id: number;
    test_code: string;
    test_name: string;
    sample_type: string;
    unit: string;
    reference_range: string;
    price: string;
    is_active: boolean;
}