import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { toParams } from '../../../shared/utils/http-params';
import { Bill, BillFilters, PaymentInput } from '../models/receptionist.model';

@Service()
export class BillingService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/receptionist/bills`;

  getBills(filters: BillFilters = {}): Observable<Bill[]> {
    return this.http.get<Bill[]>(`${this.url}/`, { params: toParams(filters) });
  }

  getBill(id: number): Observable<Bill> {
    return this.http.get<Bill>(`${this.url}/${id}/`);
  }

  // Django answers with the updated bill, including the new payment and status
  payBill(id: number, data: PaymentInput): Observable<Bill> {
    return this.http.post<Bill>(`${this.url}/${id}/pay/`, data);
  }
}