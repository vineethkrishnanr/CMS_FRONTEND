import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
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
});