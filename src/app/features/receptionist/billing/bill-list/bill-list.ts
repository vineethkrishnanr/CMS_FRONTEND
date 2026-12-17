import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { catchError, debounceTime, merge, of, startWith, Subject, switchMap, tap } from 'rxjs';
import { Loader } from '../../../../shared/components/loader/loader';
import { PageHeader } from '../../../../shared/components/page-header/page-header';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';
import {
  BILL_STATUS_DISPLAY,
  BILL_TYPE_LABELS,
  Bill,
  BillStatus,
  BillType,
} from '../../models/receptionist.model';
import { BillingService } from '../../services/billing.service';

const PAGE_SIZE = 50;

@Component({
  selector: 'app-bill-list',
  imports: [CurrencyPipe, DatePipe, ReactiveFormsModule, RouterLink, PageHeader, StatusBadge, Loader],
  templateUrl: './bill-list.html',
  styleUrl: './bill-list.scss',
})
export class BillList {
  private billing = inject(BillingService);
  private retry$ = new Subject<void>();

  display = BILL_STATUS_DISPLAY;
  typeLabels = BILL_TYPE_LABELS;
  statuses = Object.keys(BILL_STATUS_DISPLAY) as BillStatus[];
  types = Object.keys(BILL_TYPE_LABELS) as BillType[];

  // 'DUE' is our own choice, not a Django status: it means pending or partially paid
  filters = inject(FormBuilder).nonNullable.group({
    status: 'DUE',
    bill_type: '',
  });

  list = signal<Bill[]>([]);
  loading = signal(true);
  error = signal('');

  visibleCount = signal(PAGE_SIZE);
  visible = computed(() => this.list().slice(0, this.visibleCount()));

  constructor() {
    merge(this.filters.valueChanges, this.retry$)
      .pipe(
        startWith(null),
        debounceTime(300),
        tap(() => {
          this.loading.set(true);
          this.error.set('');
        }),
        switchMap(() => {
          const { status, bill_type } = this.filters.getRawValue();
          // Django filters by one status only, so "needs payment" is filtered here instead
          return this.billing.getBills({ status: status === 'DUE' ? '' : status, bill_type }).pipe(
            catchError(() => {
              this.error.set('Could not load bills. Check your connection and try again.');
              return of([] as Bill[]);
            }),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe((bills) => {
        const due = this.filters.controls.status.value === 'DUE';
        this.list.set(
          due ? bills.filter((b) => b.status === 'PENDING' || b.status === 'PARTIALLY_PAID') : bills,
        );
        this.visibleCount.set(PAGE_SIZE);
        this.loading.set(false);
      });
  }

  isDue(bill: Bill): boolean {
    return bill.status === 'PENDING' || bill.status === 'PARTIALLY_PAID';
  }

  retry(): void {
    this.retry$.next();
  }

  showMore(): void {
    this.visibleCount.update((count) => count + PAGE_SIZE);
  }
}