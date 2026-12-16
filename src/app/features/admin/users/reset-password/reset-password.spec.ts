import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StaffUser } from '../../models/admin.model';
import { ResetPassword } from './reset-password';

const user = { id: 7, username: 'recep1' } as StaffUser;

describe('ResetPassword', () => {
  let fixture: ComponentFixture<ResetPassword>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ResetPassword],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ResetPassword);
    fixture.componentRef.setInput('user', user);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('does not send anything when the passwords differ', () => {
    fixture.componentInstance.form.setValue({ new_password: 'Strong#2026', confirm: 'Different#1' });
    fixture.componentInstance.submit();

    http.expectNone((req) => req.url.includes('reset-password'));
  });

  it('sends the new password for the chosen user', () => {
    fixture.componentInstance.form.setValue({ new_password: 'Strong#2026', confirm: 'Strong#2026' });
    fixture.componentInstance.submit();

    const req = http.expectOne((r) => r.url.endsWith('/admin/users/7/reset-password/'));
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ new_password: 'Strong#2026' });
    req.flush({ detail: 'ok' });
  });
});