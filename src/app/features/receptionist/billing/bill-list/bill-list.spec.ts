import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Bill } from '../../models/receptionist.model';
import { BillList } from './bill-list';

const make = (id: number, status: Bill['status'], paid = 0): Bill => ({
  bill_id: id,
  appointment: 5,
  bill_type: 'CONSULTATION',
  patient: 12,
  patient_name: `Patient ${id}`,
  bill_date: '2026-12-16T10:00:00Z',
  total_amount: '500.00',
  status,
  amount_paid: paid,
  balance_due: 500 - paid,
  items: [],
  payments: [],
});

describe('BillList', () => {
  let fixture: ComponentFixture<BillList>;
  let http: HttpTestingController;

  const waitForDebounce = () => new Promise((resolve) => setTimeout(resolve, 350));
  const request = () => http.expectOne((r) => r.url.endsWith('/receptionist/bills/'));

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BillList],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(BillList);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('opens on the bills that still need payment', async () => {
    await waitForDebounce();
    const req = request();
    expect(req.request.params.has('status')).toBe(false);
    req.flush([make(1, 'PENDING'), make(2, 'PAID', 500), make(3, 'PARTIALLY_PAID', 200)]);
    await fixture.whenStable();

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Patient 1');
    expect(text).toContain('Patient 3');
    expect(text).not.toContain('Patient 2');
  });

  it('shows the money in rupees', async () => {
    await waitForDebounce();
    request().flush([make(3, 'PARTIALLY_PAID', 200)]);
    await fixture.whenStable();

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('₹500.00');
    expect(text).toContain('₹300.00');
  });

  it('asks Django for the chosen status', async () => {
    await waitForDebounce();
    request().flush([]);

    fixture.componentInstance.filters.controls.status.setValue('PAID');
    await waitForDebounce();

    const req = request();
    expect(req.request.params.get('status')).toBe('PAID');
    req.flush([]);
  });
});