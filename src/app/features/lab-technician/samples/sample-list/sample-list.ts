import { Component, inject, signal } from '@angular/core';
import { ChangeDetectorRef } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { errorMessage, fieldErrors } from '../../../../shared/utils/api-error';
import { HttpErrorResponse } from '@angular/common/http';
import { ToastService } from '../../../../shared/components/toast/toast.service';
import { LabOrder, LabSample, LabTest } from '../../models/lab.model';
import { LabService } from '../../services/lab.service';
import { forkJoin } from 'rxjs';

@Component({
  imports: [FormsModule, DatePipe],
  selector: 'app-sample-list',
  styleUrl: './sample-list.scss',
  templateUrl: './sample-list.html',
})
export class SampleList {
  private service = inject(LabService);
  private toast = inject(ToastService);
  private cdr = inject(ChangeDetectorRef);
  samples = signal<LabSample[]>([]);
  orders = signal<LabOrder[]>([]);
  tests = signal<LabTest[]>([]);
  loading = signal(true);
  error = signal('');
  selected = signal<LabSample | null>(null);
  rejecting = signal<LabSample | null>(null);
  rejectionReason = signal('');
  validationErrors = signal<Record<string, string>>({});
  actionBusy = signal(false);
  constructor() { this.load(); }
  load(): void {
    this.error.set('');
    this.loading.set(true);
    forkJoin({
      samples: this.service.getSamples(),
      orders: this.service.getOrders(),
      tests: this.service.getTests(),
    }).subscribe({
      next: ({ samples, orders, tests }) => {
        this.samples.set(samples);
        this.orders.set(orders);
        this.tests.set(tests);
        this.loading.set(false);
        this.cdr.markForCheck();
      },
      error: (err) => { this.error.set(errorMessage(err)); this.loading.set(false); this.cdr.markForCheck(); },
    });
  }
  accept(sample: LabSample): void {
    if (String(sample.status).toUpperCase() !== 'COLLECTED' || this.actionBusy()) return;
    const id = this.sampleId(sample);
    if (!id || !confirm('Accept this sample?')) return;
    this.actionBusy.set(true);
    this.service.acceptSample(id).subscribe({
      next: () => { this.actionBusy.set(false); this.toast.success('Sample accepted'); this.load(); },
      error: (err) => { this.actionBusy.set(false); this.toast.error(errorMessage(err)); },
    });
  }
  reject(sample: LabSample): void {
    if (String(sample.status).toUpperCase() !== 'COLLECTED' || this.actionBusy()) return;
    this.selected.set(null);
    this.rejecting.set(sample);
    this.rejectionReason.set('');
    this.validationErrors.set({});
  }
  submitRejected(): void {
    const sample = this.rejecting();
    const id = sample ? this.sampleId(sample) : null;
    if (!sample || !id) {
      this.toast.error('Sample ID is unavailable.');
      return;
    }
    if (!this.rejectionReason().trim()) {
      this.toast.error('Rejection reason is required.');
      return;
    }
    if (this.actionBusy()) return;
    this.validationErrors.set({});
    this.actionBusy.set(true);
    this.cdr.markForCheck();
    this.service.rejectSample(id, { rejection_reason: this.rejectionReason().trim() }).subscribe({
      next: () => {
        this.actionBusy.set(false);
        this.toast.success('Sample rejected');
        this.rejecting.set(null);
        this.rejectionReason.set('');
        this.cdr.markForCheck();
        this.load();
      },
      error: (err: HttpErrorResponse) => {
        this.actionBusy.set(false);
        this.validationErrors.set(fieldErrors(err));
        this.toast.error(`${err.status} ${errorMessage(err)}`.trim());
        this.cdr.markForCheck();
      },
    });
  }
  orderId(sample: LabSample): number | null {
    const id = Number(sample.lab_order);
    return Number.isFinite(id) && id > 0 ? id : null;
  }
  order(sample: LabSample): LabOrder | undefined {
    const id = this.orderId(sample);
    return this.orders().find((item) => Number(item.lab_order_id) === id);
  }
  patientName(sample: LabSample): string {
    return this.order(sample)?.patient_name || 'Unavailable';
  }
  patientId(sample: LabSample): number | string {
    return this.order(sample)?.patient ?? 'Unavailable';
  }
  testName(sample: LabSample): string {
    return this.order(sample)?.test_name || 'Unavailable';
  }
  doctorName(sample: LabSample): string {
    return this.order(sample)?.ordered_by_name || 'Unavailable';
  }
  sampleType(sample: LabSample): string {
    const collectedType = sample.sample_type;
    if (typeof collectedType === 'string' && collectedType.trim()) return collectedType;
    const order = this.order(sample);
    const testId = order?.test;
    if (testId == null) return 'Unavailable';
    const test = this.tests().find((item) => Number(item.test_id) === Number(testId));
    return test?.sample_type || 'Unavailable';
  }
  rejected(sample: LabSample): boolean {
    return String(sample.status ?? '').toUpperCase() === 'REJECTED';
  }
  sampleId(sample: LabSample): number | null {
    const id = Number(sample.sample_id);
    return Number.isFinite(id) && id > 0 ? id : null;
  }
  validationEntries(): [string, string][] { return Object.entries(this.validationErrors()); }
  value(record: LabSample, keys: (keyof LabSample)[]): unknown { for (const key of keys) if (record[key] != null) return record[key]; return '—'; }
}
