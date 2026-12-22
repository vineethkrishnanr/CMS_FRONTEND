import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { toParams } from '../../../shared/utils/http-params';
import {
  Appointment,
  AppointmentFilters,
  AppointmentInput,
  Availability,
  Bill,
  Doctor,
} from '../models/receptionist.model';

@Service()
export class AppointmentService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/receptionist`;

  getDoctors(): Observable<Doctor[]> {
    return this.http.get<Doctor[]>(`${this.url}/doctors/`);
  }

  // Working hours and every time slot of one doctor on one day (date = YYYY-MM-DD)
  getAvailability(doctorId: number, date: string): Observable<Availability> {
    return this.http.get<Availability>(`${this.url}/doctors/${doctorId}/availability/`, {
      params: new HttpParams().set('date', date),
    });
  }

  getAppointments(filters: AppointmentFilters = {}): Observable<Appointment[]> {
    return this.http.get<Appointment[]>(`${this.url}/appointments/`, { params: toParams(filters) });
  }

  createAppointment(data: AppointmentInput): Observable<Appointment> {
    return this.http.post<Appointment>(`${this.url}/appointments/`, data);
  }

  cancelAppointment(id: number): Observable<Appointment> {
    return this.http.post<Appointment>(`${this.url}/appointments/${id}/cancel/`, {});
  }

  // After the doctor finalizes: bills the lab tests and medicines of the visit
  createServicesBill(id: number): Observable<Bill> {
    return this.http.post<Bill>(`${this.url}/appointments/${id}/services-bill/`, {});
  }
}