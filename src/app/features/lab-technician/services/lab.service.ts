import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  AmendResultInput, CollectSampleInput, EnterResultInput, LabOrder,
  LabResult, LabSample, LabTest, LabTestPayload, RejectSampleInput, UpdateLabResultInput,
} from '../models/lab.model';

@Service()
export class LabService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/lab`;

  getTests(): Observable<LabTest[]> { return this.http.get<LabTest[]>(`${this.url}/tests/`); }
  getTest(id: number): Observable<LabTest> { return this.http.get<LabTest>(`${this.url}/tests/${id}/`); }
  createTest(payload: LabTestPayload): Observable<LabTest> { return this.http.post<LabTest>(`${this.url}/tests/`, payload); }
  updateTest(id: number, payload: Partial<LabTestPayload>, replace = false): Observable<LabTest> {
    return replace
      ? this.http.put<LabTest>(`${this.url}/tests/${id}/`, payload)
      : this.http.patch<LabTest>(`${this.url}/tests/${id}/`, payload);
  }

  getOrders(params: Record<string, string> = {}): Observable<LabOrder[]> {
    return this.http.get<LabOrder[]>(`${this.url}/orders/`, { params: new HttpParams({ fromObject: params }) });
  }
  getOrder(id: number): Observable<LabOrder> { return this.http.get<LabOrder>(`${this.url}/orders/${id}/`); }
  collectSample(orderId: number, payload: CollectSampleInput = {}): Observable<LabSample> {
    return this.http.post<LabSample>(`${this.url}/orders/${orderId}/collect-sample/`, payload);
  }
  enterResult(orderId: number, payload: EnterResultInput): Observable<LabResult> {
    return this.http.post<LabResult>(`${this.url}/orders/${orderId}/result/`, payload);
  }

  getSamples(): Observable<LabSample[]> { return this.http.get<LabSample[]>(`${this.url}/samples/`); }
  getSample(id: number): Observable<LabSample> { return this.http.get<LabSample>(`${this.url}/samples/${id}/`); }
  acceptSample(id: number): Observable<LabSample> { return this.http.post<LabSample>(`${this.url}/samples/${id}/accept/`, {}); }
  rejectSample(id: number, payload: RejectSampleInput): Observable<LabSample> { return this.http.post<LabSample>(`${this.url}/samples/${id}/reject/`, payload); }

  getResults(): Observable<LabResult[]> { return this.http.get<LabResult[]>(`${this.url}/results/`); }
  getResult(id: number): Observable<LabResult> { return this.http.get<LabResult>(`${this.url}/results/${id}/`); }
  verifyResult(id: number): Observable<LabResult> { return this.http.post<LabResult>(`${this.url}/results/${id}/verify/`, {}); }
  updateResult(id: number, payload: UpdateLabResultInput): Observable<LabResult> { return this.http.patch<LabResult>(`${this.url}/results/${id}/`, payload); }
  amendResult(id: number, payload: AmendResultInput): Observable<LabResult> { return this.http.post<LabResult>(`${this.url}/results/${id}/amend/`, payload); }
}
