import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Profile } from './profile';

describe('Profile', () => {
  let fixture: ComponentFixture<Profile>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Profile],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Profile);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('shows the signed-in user details', async () => {
    http.expectOne((req) => req.url.endsWith('/admin/me/')).flush({
      id: 2,
      username: 'recep1',
      first_name: 'Anu',
      last_name: 'Nair',
      email: 'anu@clinic.test',
      role: 'RECEPTIONIST',
      phone: '',
      address: '',
      is_active: true,
      date_joined: '2026-01-01T00:00:00Z',
      last_login: null,
      consultation_fee: null,
    });
    await fixture.whenStable();

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Anu Nair');
    expect(text).toContain('Receptionist');
    expect(text).toContain('anu@clinic.test');
    expect(text).toContain('first sign in');
  });

  it('shows an error when the profile cannot be loaded', async () => {
    http
      .expectOne((req) => req.url.endsWith('/admin/me/'))
      .flush({}, { status: 500, statusText: 'Server Error' });
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('Something went wrong');
  });
});