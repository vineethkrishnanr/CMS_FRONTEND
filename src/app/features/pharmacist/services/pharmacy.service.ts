import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  ApiRecord, BatchCreateInput, BatchUpdateInput, Dispensation, DispenseInput,
  Medicine, MedicineBatch, MedicineInput, Prescription,
} from '../models/pharmacy.model';

@Service()
export class PharmacyService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/pharmacist`;

  getMedicines(): Observable<Medicine[]> { return this.http.get<Medicine[]>(`${this.url}/medicines/`); }
  getMedicine(id: number): Observable<Medicine> { return this.http.get<Medicine>(`${this.url}/medicines/${id}/`); }
  createMedicine(payload: MedicineInput): Observable<Medicine> { return this.http.post<Medicine>(`${this.url}/medicines/`, payload); }
  updateMedicine(id: number, payload: Partial<MedicineInput>): Observable<Medicine> {
    return this.http.patch<Medicine>(`${this.url}/medicines/${id}/`, payload);
  }
  deleteMedicine(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/medicines/${id}/`); }
  getLowStock(): Observable<Medicine[]> { return this.http.get<Medicine[]>(`${this.url}/medicines/low-stock/`); }

  getBatches(): Observable<MedicineBatch[]> { return this.http.get<MedicineBatch[]>(`${this.url}/batches/`); }
  getBatch(id: number): Observable<MedicineBatch> { return this.http.get<MedicineBatch>(`${this.url}/batches/${id}/`); }
  createBatch(payload: BatchCreateInput): Observable<MedicineBatch> { return this.http.post<MedicineBatch>(`${this.url}/batches/`, payload); }
  updateBatch(id: number, payload: BatchUpdateInput): Observable<MedicineBatch> {
    return this.http.patch<MedicineBatch>(`${this.url}/batches/${id}/`, payload);
  }
  deleteBatch(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/batches/${id}/`); }
  getExpiring(days = 30): Observable<MedicineBatch[]> {
    return this.http.get<MedicineBatch[]>(`${this.url}/batches/expiring/`, { params: new HttpParams().set('days', days) });
  }

  getPendingPrescriptions(patient?: number): Observable<Prescription[]> {
    const params = patient ? new HttpParams().set('patient', patient) : undefined;
    return this.http.get<Prescription[]>(`${this.url}/prescriptions/pending/`, { params });
  }
  getDispensations(prescriptionItem?: number): Observable<Dispensation[]> {
    const params = prescriptionItem ? new HttpParams().set('prescription_item', prescriptionItem) : undefined;
    return this.http.get<Dispensation[]>(`${this.url}/dispensations/`, { params });
  }
  getDispensation(id: number): Observable<Dispensation> { return this.http.get<Dispensation>(`${this.url}/dispensations/${id}/`); }
  dispense(payload: DispenseInput): Observable<Dispensation> { return this.http.post<Dispensation>(`${this.url}/dispensations/`, payload); }
}
