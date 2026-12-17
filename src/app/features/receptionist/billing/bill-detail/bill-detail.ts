import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Loader } from '../../../../shared/components/loader/loader';
import { PageHeader } from '../../../../shared/components/page-header/page-header';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';
import { errorMessage } from '../../../../shared/utils/api-error';
import {
  BILL_STATUS_DISPLAY,
  BILL_TYPE_LABELS,
  Bill,
  PAYMENT_METHOD_LABELS,
} from '../../models/receptionist.model';
import { BillingService } from '../../services/billing.service';
import { PaymentForm } from '../payment-form/payment-form';

@Component({
  selector: 'app-bill-detail',
  imports: [CurrencyPipe, DatePipe, RouterLink, PageHeader, StatusBadge, Loader, PaymentForm],
  templateUrl: './bill-detail.html',
  styleUrl: './bill-detail.scss',
})
export class BillDetail {
  private billing = inject(BillingService);
  private id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));

  display = BILL_STATUS_DISPLAY;
  typeLabels = BILL_TYPE_LABELS;
  methodLabels = PAYMENT_METHOD_LABELS;

  bill = signal<Bill | null>(null);
  loading = signal(true);
  error = signal('');

  needsPayment = computed(() => {
    const status = this.bill()?.status;
    return status === 'PENDING' || status === 'PARTIALLY_PAID';
  });

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');

    this.billing
      .getBill(this.id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (bill) => this.bill.set(bill),
        error: (err: HttpErrorResponse) => this.error.set(errorMessage(err)),
      });
  }

  print(): void {
    window.print();
  }
}