import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Patient, PatientInput } from '../models/receptionist.model';

@Service()
export class PatientService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/receptionist/patients`;

  // search matches the patient's name, phone number or id
  getPatients(search = ''): Observable<Patient[]> {
    const params = search ? new HttpParams().set('search', search) : new HttpParams();
    return this.http.get<Patient[]>(`${this.url}/`, { params });
  }

  getPatient(id: number): Observable<Patient> {
    return this.http.get<Patient>(`${this.url}/${id}/`);
  }

  createPatient(data: PatientInput): Observable<Patient> {
    return this.http.post<Patient>(`${this.url}/`, data);
  }

  updatePatient(id: number, data: PatientInput): Observable<Patient> {
    return this.http.patch<Patient>(`${this.url}/${id}/`, data);
  }
}