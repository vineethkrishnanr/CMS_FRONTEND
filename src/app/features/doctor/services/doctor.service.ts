import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { toParams } from '../../../shared/utils/http-params';
import {
    Consultation, ConsultationFilters, ConsultationNotes, LabOrder, LabOrderInput,
    LabTest, Medicine, PatientHistory, PrescriptionInput, PrescriptionItem, QueueItem,
} from '../models/doctor.model';

@Service()
export class DoctorService {
    private http = inject(HttpClient);
    private url = `${environment.apiUrl}/doctor`;

    // ---- Queue ----
    getQueue(date?: string, status = 'active'): Observable<QueueItem[]> {
        return this.http.get<QueueItem[]>(`${this.url}/queue/`, { params: toParams({ date, status }) });
    }

    // ---- Consultations ----
    startConsultation(appointmentId: number): Observable<Consultation> {
        return this.http.post<Consultation>(`${this.url}/consultations/`, { appointment: appointmentId });
    }
    getConsultations(filters: ConsultationFilters = {}): Observable<Consultation[]> {
        return this.http.get<Consultation[]>(`${this.url}/consultations/`, { params: toParams({ ...filters }) });
    }
    getConsultation(id: number): Observable<Consultation> {
        return this.http.get<Consultation>(`${this.url}/consultations/${id}/`);
    }
    updateConsultation(id: number, notes: Partial<ConsultationNotes>): Observable<Consultation> {
        return this.http.patch<Consultation>(`${this.url}/consultations/${id}/`, notes);
    }
    finalize(id: number): Observable<Consultation> {
        return this.http.post<Consultation>(`${this.url}/consultations/${id}/finalize/`, {});
    }

    // ---- Prescriptions ----
    addPrescription(data: PrescriptionInput): Observable<PrescriptionItem> {
        return this.http.post<PrescriptionItem>(`${this.url}/prescriptions/`, data);
    }
    updatePrescription(id: number, data: Partial<PrescriptionInput>): Observable<PrescriptionItem> {
        return this.http.patch<PrescriptionItem>(`${this.url}/prescriptions/${id}/`, data);
    }
    deletePrescription(id: number): Observable<void> {
        return this.http.delete<void>(`${this.url}/prescriptions/${id}/`);
    }
    cancelPrescription(id: number): Observable<PrescriptionItem> {
        return this.http.post<PrescriptionItem>(`${this.url}/prescriptions/${id}/cancel/`, {});
    }

    // ---- Lab orders ----
    orderLabTest(data: LabOrderInput): Observable<LabOrder> {
        return this.http.post<LabOrder>(`${this.url}/lab-orders/`, data);
    }
    cancelLabOrder(id: number): Observable<LabOrder> {
        return this.http.post<LabOrder>(`${this.url}/lab-orders/${id}/cancel/`, {});
    }

    // ---- History ----
    getPatientHistory(patientId: number): Observable<PatientHistory> {
        return this.http.get<PatientHistory>(`${this.url}/patients/${patientId}/history/`);
    }

    // ---- Catalogues (read-only; these endpoints live in the pharmacist / lab apps) ----
    searchMedicines(search = ''): Observable<Medicine[]> {
        return this.http.get<Medicine[]>(`${environment.apiUrl}/pharmacist/medicines/`, {
            params: toParams({ search, active: 'true' }),
        });
    }
    getLabTests(search = ''): Observable<LabTest[]> {
        return this.http.get<LabTest[]>(`${environment.apiUrl}/lab/tests/`, {
            params: toParams({ search, active: 'true' }),
        });
    }
}