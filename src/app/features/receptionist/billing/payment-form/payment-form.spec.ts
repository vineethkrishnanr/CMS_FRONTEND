import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Bill } from '../../models/receptionist.model';
import { PaymentForm } from './payment-form';

const bill: Bill = {
  bill_id: 7,
  appointment: 5,
  bill_type: 'CONSULTATION',
  patient: 12,
  patient_name: 'Meera Pillai',
  bill_date: '2026-12-16T10:00:00Z',
  total_amount: '500.00',
  status: 'PENDING',
  amount_paid: 0,
  balance_due: 500,
  items: [],
  payments: [],
};

describe('PaymentForm', () => {
  let fixture: ComponentFixture<PaymentForm>;
  let http: HttpTestingController;
  let paidBills: Bill[];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentForm],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(PaymentForm);
    fixture.componentRef.setInput('bill', bill);
    paidBills = [];
    fixture.componentInstance.paid.subscribe((b) => paidBills.push(b));
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  it('suggests paying the whole balance', () => {
    expect(fixture.componentInstance.form.controls.amount.value).toBe(500);
  });

  it('asks for a reference unless the payment is cash', () => {
    const form = fixture.componentInstance.form;

    form.controls.payment_method.setValue('UPI');
    expect(form.controls.transaction_reference.hasError('required')).toBe(true);

    form.controls.payment_method.setValue('CASH');
    expect(form.controls.transaction_reference.valid).toBe(true);
  });

  it('does not accept more than the balance due', () => {
    const form = fixture.componentInstance.form;
    form.controls.amount.setValue(600);
    fixture.componentInstance.submit();

    http.expectNone((r) => r.url.includes('/pay/'));
    expect(form.controls.amount.hasError('max')).toBe(true);
  });

  it('sends a cash payment and reports the updated bill', () => {
    fixture.componentInstance.submit();

    const req = http.expectOne((r) => r.url.endsWith('/receptionist/bills/7/pay/'));
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      amount: 500,
      payment_method: 'CASH',
      transaction_reference: '',
    });
    req.flush({ ...bill, status: 'PAID', amount_paid: 500, balance_due: 0 });

    expect(paidBills.length).toBe(1);
    expect(paidBills[0].status).toBe('PAID');
  });
});