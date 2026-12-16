import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { PatientDetail } from './patient-detail';

describe('PatientDetail', () => {
  let fixture: ComponentFixture<PatientDetail>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PatientDetail],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        // Pretend the address is /reception/patients/12
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: '12' }) } } },
      ],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(PatientDetail);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('loads the patient named in the address', async () => {
    http.expectOne((req) => req.url.endsWith('/receptionist/patients/12/')).flush({
      patient_id: 12,
      name: 'Meera Pillai',
      dob: '1990-05-10',
      gender: 'Female',
      phone: '9847012345',
      address: 'Kowdiar, Thiruvananthapuram',
      email: '',
      blood_group: 'O+',
      created_at: '2026-12-01T10:00:00Z',
    });
    await fixture.whenStable();

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Meera Pillai');
    expect(text).toContain('Patient #12');
    expect(text).toContain('Kowdiar');
  });

  it('shows the error when the patient does not exist', async () => {
    http
      .expectOne((req) => req.url.endsWith('/receptionist/patients/12/'))
      .flush({ detail: 'No Patient matches the given query.' }, { status: 404, statusText: 'Not Found' });
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('No Patient matches');
  });
});