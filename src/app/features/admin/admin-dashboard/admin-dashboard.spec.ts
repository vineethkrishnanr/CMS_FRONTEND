import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminDashboard } from './admin-dashboard';

describe('AdminDashboard', () => {
  let fixture: ComponentFixture<AdminDashboard>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminDashboard],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(AdminDashboard);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('shows the numbers from the API', async () => {
    http.expectOne((req) => req.url.endsWith('/admin/dashboard/')).flush({
      active_staff_by_role: {
        ADMINISTRATOR: 1,
        RECEPTIONIST: 2,
        DOCTOR: 3,
        LAB_TECHNICIAN: 1,
        PHARMACIST: 1,
      },
      inactive_staff: 4,
      total_patients: 128,
      appointments_today: 9,
      audit_events_today: 15,
    });
    await fixture.whenStable();

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('128');
    expect(text).toContain('Registered patients');
    expect(text).toContain('Receptionist');
  });

  it('shows an error when the API fails', async () => {
    http
      .expectOne((req) => req.url.endsWith('/admin/dashboard/'))
      .flush({}, { status: 500, statusText: 'Server Error' });
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('Something went wrong');
  });
});