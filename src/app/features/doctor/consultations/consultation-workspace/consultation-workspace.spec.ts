import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { Consultation } from '../../models/doctor.model';
import { ConsultationWorkspace } from './consultation-workspace';

const consultation = {
  consultation_id: 3,
  appointment: 5,
  appointment_date: '2026-12-21',
  patient: {
    patient_id: 12,
    name: 'Meera Pillai',
    dob: '1990-05-10',
    gender: 'Female',
    phone: '9847012345',
    blood_group: 'O+',
  },
  chief_complaint: 'Fever for 3 days',
  examination: '',
  diagnosis: '',
  treatment_plan: '',
  follow_up_date: null,
  finalized: false,
  prescription_items: [
    {
      prescription_item_id: 1,
      consultation: 3,
      medicine: 2,
      medicine_name: 'Paracetamol',
      strength: '500mg',
      dosage_form: 'Tablet',
      dosage: '1 tablet',
      frequency: 'Twice a day',
      duration: '3 days',
      quantity: 6,
      instructions: '',
      status: 'PRESCRIBED',
    },
  ],
  lab_orders: [],
} as unknown as Consultation;

describe('ConsultationWorkspace', () => {
  let fixture: ComponentFixture<ConsultationWorkspace>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConsultationWorkspace],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        // Pretend the address is /doctor/consultations/3
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: '3' }) } } },
      ],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ConsultationWorkspace);
    fixture.detectChanges();

    // The page also loads the medicine and lab-test catalogues when it opens
    http.expectOne((r) => r.url.endsWith('/pharmacist/medicines/')).flush([]);
    http.expectOne((r) => r.url.endsWith('/lab/tests/')).flush([]);
  });

  afterEach(() => http.verify());

  const load = async (data: Consultation) => {
    http.expectOne((r) => r.url.endsWith('/doctor/consultations/3/')).flush(data);
    await fixture.whenStable();
  };

  it('loads the consultation named in the address', async () => {
    await load(consultation);

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Meera Pillai');
    expect(text).toContain('Paracetamol');
  });

  it('asks for a diagnosis before finalizing', async () => {
    await load(consultation);
    fixture.componentInstance.askFinalize();

    expect(fixture.componentInstance.pending()).toBeNull();
    http.expectNone((r) => r.url.includes('finalize'));
  });

  it('locks the consultation once it is finalized', async () => {
    await load({ ...consultation, diagnosis: 'Viral fever', finalized: true });

    expect(fixture.componentInstance.locked()).toBe(true);
  });
});