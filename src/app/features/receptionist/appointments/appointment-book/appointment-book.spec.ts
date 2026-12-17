import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { vi } from 'vitest';
import { todayIso } from '../../../../shared/utils/dates';
import { AppointmentBook } from './appointment-book';

const meera = {
  patient_id: 12,
  name: 'Meera Pillai',
  dob: '1990-05-10',
  gender: 'Female',
  phone: '9847012345',
  address: '',
  email: '',
  blood_group: 'O+',
  created_at: '',
};

const availability = {
  doctor: 3,
  doctor_name: 'Rahul Menon',
  consultation_fee: '500.00',
  date: todayIso(),
  weekday: 'Wednesday',
  working: true,
  available_count: 1,
  slots: [
    { start_time: '09:00:00', end_time: '09:15:00', available: true },
    { start_time: '09:15:00', end_time: '09:30:00', available: false },
  ],
};

describe('AppointmentBook', () => {
  let fixture: ComponentFixture<AppointmentBook>;
  let http: HttpTestingController;
  let navigate: ReturnType<typeof vi.spyOn>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppointmentBook],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        // Pretend the address is /reception/appointments/new?patient=12
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { queryParamMap: convertToParamMap({ patient: '12' }) } },
        },
      ],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(AppointmentBook);
    fixture.detectChanges();

    http
      .expectOne((r) => r.url.endsWith('/receptionist/doctors/'))
      .flush([{ id: 3, name: 'Rahul Menon', consultation_fee: '500.00' }]);
    http.expectOne((r) => r.url.endsWith('/receptionist/patients/12/')).flush(meera);
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  const chooseDoctor = async () => {
    fixture.componentInstance.form.controls.doctor.setValue('3');
    const req = http.expectOne((r) => r.url.endsWith('/receptionist/doctors/3/availability/'));
    expect(req.request.params.get('date')).toBe(todayIso());
    req.flush(availability);
    await fixture.whenStable();
  };

  it('starts with the patient from the address', () => {
    expect(fixture.nativeElement.textContent).toContain('Meera Pillai');
  });

  it('shows free and taken slots after a doctor is chosen', async () => {
    await chooseDoctor();

    const slots = fixture.nativeElement.querySelectorAll('.slot');
    expect(slots.length).toBe(2);
    expect(slots[0].disabled).toBe(false);
    expect(slots[1].disabled).toBe(true);
  });

  it('does not book without a time', async () => {
    await chooseDoctor();
    fixture.componentInstance.submit();

    http.expectNone((r) => r.url.endsWith('/receptionist/appointments/'));
  });

  it('books the chosen slot and returns to the list', async () => {
    await chooseDoctor();
    fixture.componentInstance.pick('09:00:00');
    fixture.componentInstance.submit();

    const req = http.expectOne((r) => r.url.endsWith('/receptionist/appointments/'));
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      patient: 12,
      doctor: 3,
      date: todayIso(),
      start_time: '09:00:00',
      appointment_type: 'OPD',
      reason: '',
    });
    req.flush({});

    expect(navigate).toHaveBeenCalledWith(['/reception/appointments']);
  });
});