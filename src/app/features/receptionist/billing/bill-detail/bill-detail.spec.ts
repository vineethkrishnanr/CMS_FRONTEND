import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { Bill } from '../../models/receptionist.model';
import { BillDetail } from './bill-detail';

const bill: Bill = {
  bill_id: 7,
  appointment: 5,
  bill_type: 'CONSULTATION',
  patient: 12,
  patient_name: 'Meera Pillai',
  bill_date: '2026-12-16T10:00:00Z',
  total_amount: '500.00',
  status: 'PARTIALLY_PAID',
  amount_paid: 200,
  balance_due: 300,
  items: [
    {
      bill_item_id: 1,
      item_type: 'CONSULTATION',
      description: 'Consultation fee',
      quantity: 1,
      unit_price: '500.00',
      line_total: '500.00',
    },
  ],
  payments: [
    {
      payment_id: 1,
      amount: '200.00',
      payment_method: 'CASH',
      transaction_reference: '',
      status: 'SUCCESSFUL',
      paid_at: '2026-12-16T10:05:00Z',
      received_by_name: 'recep1',
    },
  ],
};

describe('BillDetail', () => {
  let fixture: ComponentFixture<BillDetail>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BillDetail],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        // Pretend the address is /reception/bills/7
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: '7' }) } } },
      ],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(BillDetail);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  const load = async (data: Bill) => {
    http.expectOne((r) => r.url.endsWith('/receptionist/bills/7/')).flush(data);
    await fixture.whenStable();
  };

  it('shows the items, the payments and the balance', async () => {
    await load(bill);

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Bill #7');
    expect(text).toContain('Consultation fee');
    expect(text).toContain('recep1');
    expect(text).toContain('₹300.00');
  });

  it('offers the payment form while money is still due', async () => {
    await load(bill);

    expect(fixture.nativeElement.querySelector('app-payment-form')).not.toBeNull();
  });

  it('hides the payment form once the bill is paid', async () => {
    await load({ ...bill, status: 'PAID', amount_paid: 500, balance_due: 0 });

    expect(fixture.nativeElement.querySelector('app-payment-form')).toBeNull();
  });
});