import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { vi } from 'vitest';
import { PatientForm } from './patient-form';

describe('PatientForm (register)', () => {
  let fixture: ComponentFixture<PatientForm>;
  let http: HttpTestingController;
  let navigate: ReturnType<typeof vi.spyOn>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PatientForm],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(PatientForm);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  const valid = {
    name: 'Meera Pillai',
    dob: '1990-05-10',
    gender: 'Female',
    phone: '9847012345',
  };

  it('does not call the API when required fields are empty', () => {
    fixture.componentInstance.submit();

    http.expectNone((req) => req.url.endsWith('/receptionist/patients/'));
  });

  it('rejects a date of birth in the future', () => {
    fixture.componentInstance.form.patchValue({ ...valid, dob: '2999-01-01' });
    fixture.componentInstance.submit();

    http.expectNone((req) => req.url.endsWith('/receptionist/patients/'));
    expect(fixture.componentInstance.form.controls.dob.hasError('future')).toBe(true);
  });

  it('rejects a phone number with letters', () => {
    fixture.componentInstance.form.patchValue({ ...valid, phone: '98abc' });

    expect(fixture.componentInstance.form.controls.phone.hasError('phone')).toBe(true);
  });

  it('registers the patient and opens their record', () => {
    fixture.componentInstance.form.patchValue(valid);
    fixture.componentInstance.submit();

    const req = http.expectOne((r) => r.url.endsWith('/receptionist/patients/'));
    expect(req.request.method).toBe('POST');
    expect(req.request.body.name).toBe('Meera Pillai');
    req.flush({ ...valid, patient_id: 12, address: '', email: '', blood_group: '', created_at: '' });

    expect(navigate).toHaveBeenCalledWith(['/reception/patients', 12]);
  });
});