import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { PatientHistory } from './patient-history';

describe('PatientHistory', () => {
  let fixture: ComponentFixture<PatientHistory>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PatientHistory],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        // Pretend the address is /doctor/patients/12/history
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ id: '12' }) } },
        },
      ],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(PatientHistory);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('shows the patient and their past visits', async () => {
    http
      .expectOne((r) => r.url.endsWith('/doctor/patients/12/history/'))
      .flush({
        patient: {
          patient_id: 12,
          name: 'Meera Pillai',
          dob: '1990-05-10',
          gender: 'Female',
          phone: '9847012345',
          blood_group: 'O+',
        },
        consultations: [],
      });
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('Meera Pillai');
  });
});
