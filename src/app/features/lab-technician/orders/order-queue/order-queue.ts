import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ToastService } from '../../../../shared/components/toast/toast.service';
import { LabService } from '../../services/lab.service';
import { LabOrder, LabTest } from '../../models/lab.model';
import { forkJoin } from 'rxjs';
import { errorMessage } from '../../../../shared/utils/api-error';

@Component({
  imports: [FormsModule, RouterLink, DatePipe],
  selector: 'app-order-queue',
  styleUrl: './order-queue.scss',
  templateUrl: './order-queue.html',
})
export class OrderQueue {
  private service = inject(LabService);
  private toast = inject(ToastService);
  orders = signal<LabOrder[]>([]);
  tests = signal<LabTest[]>([]);
  loading = signal(true);
  error = signal('');
  search = '';

  constructor() { this.load(); }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    forkJoin({ orders: this.service.getOrders(), tests: this.service.getTests() }).subscribe({
      next: ({ orders, tests }) => {
        this.orders.set(Array.isArray(orders) ? orders : []);
        this.tests.set(Array.isArray(tests) ? tests : []);
        this.loading.set(false);
      },
      error: (err) => { this.error.set(errorMessage(err)); this.loading.set(false); },
    });
  }

  orderId(order: LabOrder): number | null {
    const id = Number(order.lab_order_id);
    return Number.isFinite(id) && id > 0 ? id : null;
  }

  testName(order: LabOrder): string {
    if (typeof order.test_name === 'string' && order.test_name.trim()) return order.test_name;
    const testId = Number(order.test);
    const test = this.tests().find((item) => Number(item.test_id) === testId);
    return test?.test_name?.trim() || 'Unavailable';
  }

  doctorName(order: LabOrder): string {
    return typeof order.ordered_by_name === 'string' && order.ordered_by_name.trim() ? order.ordered_by_name : 'Unavailable';
  }

  patientName(order: LabOrder): string {
    return typeof order.patient_name === 'string' && order.patient_name.trim() ? order.patient_name : 'Unavailable';
  }

  sampleType(order: LabOrder): string {
    const testId = Number(order.test);
    const test = this.tests().find((item) => Number(item.test_id) === testId);
    return test?.sample_type?.trim() || 'Unavailable';
  }

  value(record: LabOrder, keys: string[]): unknown {
    for (const key of keys) if (record[key] !== undefined && record[key] !== null) return record[key];
    return '—';
  }

  visible(): LabOrder[] {
    const term = this.search.trim().toLowerCase();
    if (!term) return this.orders();
    return this.orders().filter((order) => JSON.stringify(order).toLowerCase().includes(term));
  }

  canCollect(order: LabOrder): boolean {
    return String(order.status ?? '').toUpperCase() === 'ORDERED'
      && this.orderId(order) !== null
      && this.testName(order) !== 'Unavailable'
      && this.sampleType(order) !== 'Unavailable';
  }

  canEnterResult(order: LabOrder): boolean {
    return String(order.status ?? '').toUpperCase() === 'PROCESSING'
      && order.has_result !== true
      && order.result == null;
  }
}
