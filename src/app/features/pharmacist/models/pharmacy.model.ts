import { Medicine as DoctorMedicine, PrescriptionItem } from '../../doctor/models/doctor.model';

export interface ApiRecord {
  [key: string]: unknown;
  id?: number;
  pk?: number;
  status?: string;
}

export type Medicine = DoctorMedicine & {
  reorder_level?: number;
};
export interface MedicineBatch extends ApiRecord {
  batch_id?: number;
  medicine?: number | string;
  batch_number?: string;
  expiry_date?: string;
  quantity_received?: number | string;
  quantity_remaining?: number | string;
  purchase_price?: string;
  selling_price?: string;
}
export type Prescription = PrescriptionItem & ApiRecord & { quantity_pending?: number };
export type Dispensation = ApiRecord;

export interface MedicineInput {
  medicine_name: string;
  generic_name: string;
  strength: string;
  dosage_form: string;
  unit_price: string;
  reorder_level: number;
  is_active: boolean;
}

export interface BatchCreateInput {
  medicine: number;
  batch_number: string;
  expiry_date: string;
  quantity_received: number;
  purchase_price: string;
  selling_price: string;
}

export interface BatchUpdateInput {
  batch_number?: string;
  expiry_date?: string;
  purchase_price?: string;
  selling_price?: string;
}

export interface DispenseInput {
  prescription_item: number;
  batch: number;
  quantity_dispensed: number;
}
