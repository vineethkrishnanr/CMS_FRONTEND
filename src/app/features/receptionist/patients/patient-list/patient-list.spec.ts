import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Patient } from '../../models/receptionist.model';
import { PatientList } from './patient-list';

const meera: Patient = {
  patient_id: 12,
  name: 'Meera Pillai',
  dob: '1990-05-10',
  gender: 'Female',
  phone: '9847012345',
  address: '',
  email: '',
  blood_group: 'O+',
  created_at: '2026-12-01T10:00:00Z',
};

describe('PatientList', () => {
  let fixture: ComponentFixture<PatientList>;
  let http: HttpTestingController;

  const waitForDebounce = () => new Promise((resolve) => setTimeout(resolve, 350));

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PatientList],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(PatientList);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('shows the patients returned by the API', async () => {
    await waitForDebounce();
    http.expectOne((req) => req.url.endsWith('/receptionist/patients/')).flush([meera]);
    await fixture.whenStable();

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Meera Pillai');
    expect(text).toContain('#12');
    expect(text).toContain('O+');
  });

  it('lists the lowest patient ID first', async () => {
    await waitForDebounce();
    const patient = (id: number): Patient => ({ ...meera, patient_id: id, name: `Patient ${id}` });
    http
      .expectOne((req) => req.url.endsWith('/receptionist/patients/'))
      .flush([patient(3), patient(1), patient(2)]);
    await fixture.whenStable();

    const ids = [...fixture.nativeElement.querySelectorAll('tbody .id')].map((el: Element) =>
      el.textContent?.trim(),
    );
    expect(ids).toEqual(['#1', '#2', '#3']);
  });

  it('sends the typed text as the search', async () => {
    await waitForDebounce();
    http.expectOne((req) => req.url.endsWith('/receptionist/patients/')).flush([]);

    fixture.componentInstance.search.setValue('meera');
    await waitForDebounce();

    const req = http.expectOne((r) => r.url.endsWith('/receptionist/patients/'));
    expect(req.request.params.get('search')).toBe('meera');
    req.flush([]);
  });

  it('shows a message when nobody matches', async () => {
    await waitForDebounce();
    http.expectOne((req) => req.url.endsWith('/receptionist/patients/')).flush([]);
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('No patients registered yet.');
  });
});