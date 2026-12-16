import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StaffUser } from '../../models/admin.model';
import { UserList } from './user-list';
import { provideRouter } from '@angular/router';

const anu: StaffUser = {
  id: 1,
  username: 'recep1',
  first_name: 'Anu',
  last_name: 'Nair',
  email: 'anu@clinic.test',
  role: 'RECEPTIONIST',
  phone: '9876543210',
  address: '',
  is_active: true,
  date_joined: '2026-01-01T00:00:00Z',
  last_login: null,
  consultation_fee: null,
};

describe('UserList', () => {
  let fixture: ComponentFixture<UserList>;
  let http: HttpTestingController;

  const waitForDebounce = () => new Promise((resolve) => setTimeout(resolve, 350));

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserList],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(UserList);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('shows the staff returned by the API', async () => {
    await waitForDebounce();
    http.expectOne((req) => req.url.endsWith('/admin/users/')).flush([anu]);
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('Anu Nair');
    expect(fixture.nativeElement.textContent).toContain('Receptionist');
  });

  it('shows an error message when the API fails', async () => {
    await waitForDebounce();
    http
      .expectOne((req) => req.url.endsWith('/admin/users/'))
      .flush('error', { status: 500, statusText: 'Server Error' });
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('Could not load staff');
  });
});