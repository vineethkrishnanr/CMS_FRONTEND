import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { vi } from 'vitest';
import { todayIso } from '../../../../shared/utils/dates';
import { Appointment } from '../../models/receptionist.model';
import { AppointmentList } from './appointment-list';

const make = (id: number, status: Appointment['status'], time: string): Appointment => ({
  appointment_id: id,
  patient: 12,
  patient_name: `Patient ${id}`,
  doctor: 3,
  doctor_name: 'Rahul Menon',
  date: todayIso(),
  start_time: time,
  appointment_type: 'OPD',
  reason: 'Fever',
  status,
  consultation_bill_id: 1,
  consultation_bill_status: 'PENDING',
  token_number: null,
  created_at: '',
});

describe('AppointmentList', () => {
  let fixture: ComponentFixture<AppointmentList>;
  let http: HttpTestingController;

  const waitForDebounce = () => new Promise((resolve) => setTimeout(resolve, 350));
  const listRequest = () => http.expectOne((r) => r.url.endsWith('/receptionist/appointments/'));

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppointmentList],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(AppointmentList);
    fixture.detectChanges();
    http.expectOne((r) => r.url.endsWith('/receptionist/doctors/')).flush([]);
  });

  afterEach(() => http.verify());

  it("asks for today's appointments first", async () => {
    await waitForDebounce();
    const req = listRequest();

    expect(req.request.params.get('date')).toBe(todayIso());
    req.flush([]);
  });

  it('shows the queue in time order', async () => {
    await waitForDebounce();
    listRequest().flush([make(1, 'CONFIRMED', '11:00:00'), make(2, 'CONFIRMED', '09:30:00')]);
    await fixture.whenStable();

    const rows = fixture.nativeElement.querySelectorAll('tbody tr');
    expect(rows[0].textContent).toContain('9:30 AM');
    expect(rows[1].textContent).toContain('11:00 AM');
  });

  it('offers Cancel only for unpaid appointments', async () => {
    await waitForDebounce();
    listRequest().flush([make(1, 'PENDING_PAYMENT', '09:00:00'), make(2, 'CONFIRMED', '09:30:00')]);
    await fixture.whenStable();

    const buttons = fixture.nativeElement.querySelectorAll('tbody .btn-danger');
    expect(buttons.length).toBe(1);
  });

  it('cancels an appointment after confirmation', async () => {
    await waitForDebounce();
    listRequest().flush([make(5, 'PENDING_PAYMENT', '09:00:00')]);
    await fixture.whenStable();

    fixture.nativeElement.querySelector('tbody .btn-danger').click();
    await fixture.whenStable();
    fixture.nativeElement.querySelector('app-confirm-dialog .btn-primary').click();

    const req = http.expectOne((r) => r.url.endsWith('/receptionist/appointments/5/cancel/'));
    expect(req.request.method).toBe('POST');
    req.flush({ ...make(5, 'CANCELLED', '09:00:00') });
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('Cancelled');
  });

  describe('lab and medicine bill', () => {
    const completed = () => [make(8, 'COMPLETED', '10:00:00'), make(9, 'CONFIRMED', '10:30:00')];
    const bill = { bill_id: 21, bill_type: 'SERVICES' };

    it('is offered only for finished visits', async () => {
      await waitForDebounce();
      listRequest().flush(completed());
      await fixture.whenStable();

      const buttons = fixture.nativeElement.querySelectorAll('tbody .btn-primary');
      expect(buttons.length).toBe(1);
      expect(buttons[0].textContent).toContain('Lab and medicine bill');
    });

    it('creates the bill the first time and opens it', async () => {
      const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
      await waitForDebounce();
      listRequest().flush(completed());
      await fixture.whenStable();

      fixture.componentInstance.openServicesBill(completed()[0]);
      const lookup = http.expectOne((r) => r.url.endsWith('/receptionist/bills/'));
      expect(lookup.request.params.get('appointment')).toBe('8');
      expect(lookup.request.params.get('bill_type')).toBe('SERVICES');
      lookup.flush([]);

      const create = http.expectOne((r) => r.url.endsWith('/receptionist/appointments/8/services-bill/'));
      expect(create.request.method).toBe('POST');
      create.flush(bill);

      expect(navigate).toHaveBeenCalledWith(['/reception/bills', 21]);
    });

    it('opens the existing bill without creating another one', async () => {
      const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
      await waitForDebounce();
      listRequest().flush(completed());
      await fixture.whenStable();

      fixture.componentInstance.openServicesBill(completed()[0]);
      http.expectOne((r) => r.url.endsWith('/receptionist/bills/')).flush([bill]);

      http.expectNone((r) => r.url.includes('services-bill'));
      expect(navigate).toHaveBeenCalledWith(['/reception/bills', 21]);
    });
  });
});