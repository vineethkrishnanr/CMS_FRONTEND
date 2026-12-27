import { LabResultView } from '../../doctor/models/doctor.model';

export interface ApiRecord {
  [key: string]: unknown;
  id?: number;
  pk?: number;
  status?: string;
}

export interface LabTest {
  test_id: number;
  test_code: string;
  test_name: string;
  description: string;
  sample_type: string;
  unit: string;
  reference_range: string;
  critical_limits: string;
  price: string;
  is_active: boolean;
}

export type LabTestPayload = Omit<LabTest, 'test_id'>;

export interface CollectSampleInput {
  sample_type?: string;
  collected_at?: string;
}

export interface EnterResultInput {
  result_value: string;
  flag?: 'NORMAL' | 'LOW' | 'HIGH' | 'CRITICAL';
  remarks?: string;
}

export interface RejectSampleInput {
  rejection_reason: string;
}

export interface AmendResultInput {
  new_value: string;
  reason: string;
  amendment_type: 'CORRECTION' | 'RECHECK';
  flag?: 'NORMAL' | 'LOW' | 'HIGH' | 'CRITICAL';
}

export interface UpdateLabResultInput {
  result_value: string;
  flag?: 'NORMAL' | 'LOW' | 'HIGH' | 'CRITICAL';
  remarks?: string;
}

export interface LabOrder extends ApiRecord {
  lab_order_id?: number;
  consultation?: number;
  patient?: number;
  patient_name?: string;
  test?: number;
  test_code?: string;
  test_name?: string;
  ordered_by?: number;
  ordered_by_name?: string;
  priority?: string;
  status?: string;
  ordered_at?: string;
  samples?: LabSample[];
  has_result?: boolean;
  result?: LabResultView | null;
}

export interface LabSample {
  sample_id: number;
  lab_order: number;
  sample_type: string;
  collected_by: number;
  collected_by_name: string;
  collected_at: string;
  status: string;
  rejection_reason: string;
}
export interface LabResult extends ApiRecord {
  lab_result_id?: number;
  lab_order?: number;
  test_name?: string;
  patient_name?: string;
  result_value?: string;
  unit?: string;
  reference_range?: string;
  flag?: string;
  remarks?: string;
  is_locked?: boolean;
}
