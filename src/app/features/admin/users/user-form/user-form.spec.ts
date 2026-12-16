import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { vi } from 'vitest';
import { UserForm } from './user-form';

describe('UserForm (create)', () => {
  let fixture: ComponentFixture<UserForm>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserForm],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(UserForm);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('does not call the API when the form is empty', async () => {
    fixture.componentInstance.submit();
    await fixture.whenStable();

    http.expectNone((req) => req.url.endsWith('/admin/users/'));
    expect(fixture.nativeElement.textContent).toContain('This field is required.');
  });

  it('sends the new doctor to the API with the fee', () => {
    const form = fixture.componentInstance.form;
    form.patchValue({
      username: 'doc2',
      password: 'Strong#2026',
      first_name: 'Rahul',
      last_name: 'Menon',
      role: 'DOCTOR',
      consultation_fee: '500',
    });

    fixture.componentInstance.submit();

    const req = http.expectOne((r) => r.url.endsWith('/admin/users/'));
    expect(req.request.method).toBe('POST');
    expect(req.request.body.role).toBe('DOCTOR');
    expect(req.request.body.consultation_fee).toBe(500);
    req.flush({});
  });
});