import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { vi } from 'vitest';
import { ChangePassword } from './change-password';

describe('ChangePassword', () => {
  let fixture: ComponentFixture<ChangePassword>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChangePassword],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(ChangePassword);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('does not send anything when the new passwords differ', () => {
    fixture.componentInstance.form.setValue({
      old_password: 'Old#Pass2026',
      new_password: 'Strong#2026',
      confirm: 'Other#2026',
    });
    fixture.componentInstance.submit();

    http.expectNone((req) => req.url.includes('change-password'));
  });

  it('sends the old and new password but not the confirmation', () => {
    fixture.componentInstance.form.setValue({
      old_password: 'Old#Pass2026',
      new_password: 'Strong#2026',
      confirm: 'Strong#2026',
    });
    fixture.componentInstance.submit();

    const req = http.expectOne((r) => r.url.endsWith('/admin/change-password/'));
    expect(req.request.body).toEqual({ old_password: 'Old#Pass2026', new_password: 'Strong#2026' });
    req.flush({ detail: 'ok' });
  });

  it('shows the server message under the old password field', async () => {
    fixture.componentInstance.form.setValue({
      old_password: 'wrong',
      new_password: 'Strong#2026',
      confirm: 'Strong#2026',
    });
    fixture.componentInstance.submit();

    http
      .expectOne((r) => r.url.endsWith('/admin/change-password/'))
      .flush({ old_password: ['Old password is incorrect.'] }, { status: 400, statusText: 'Bad Request' });
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('Old password is incorrect.');
  });
});