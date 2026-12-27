import { ChangeDetectorRef, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastService } from '../../../../shared/components/toast/toast.service';
import { errorMessage, fieldErrors } from '../../../../shared/utils/api-error';
import { HttpErrorResponse } from '@angular/common/http';
import { LabService } from '../../services/lab.service';
import { LabOrder } from '../../models/lab.model';
import { finalize, timeout, TimeoutError } from 'rxjs';

@Component({
  imports: [FormsModule],
  selector: 'app-result-entry',
  styleUrl: './result-entry.scss',
  templateUrl: './result-entry.html',
})
export class ResultEntry {
  private route = inject(ActivatedRoute);
  private service = inject(LabService);
  private toast = inject(ToastService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  orderId = Number(this.route.snapshot.paramMap.get('id'));
  order = signal<LabOrder | null>(null);
  loading = signal(true);
  loadError = signal('');
  result = signal<{ result_value: string; flag: '' | 'NORMAL' | 'LOW' | 'HIGH' | 'CRITICAL'; remarks: string }>({ result_value: '', flag: '', remarks: '' });
  submitted = false;
  submitting = signal(false);
  validationErrors = signal<Record<string, string>>({});
  private loadActive = false;
  private loadWatchdog?: ReturnType<typeof setTimeout>;
  constructor() { this.load(); }
  load(): void {
    if (this.loadActive) return;
    if (!this.orderId) { this.loading.set(false); this.loadError.set('Invalid lab order ID.'); this.cdr.markForCheck(); return; }
    this.loadActive = true;
    this.loading.set(true);
    this.loadError.set('');
    this.loadWatchdog = setTimeout(() => {
      if (!this.loading()) return;
      this.loading.set(false);
      this.loadActive = false;
      this.loadError.set('Loading lab order timed out. Please try again.');
      this.cdr.markForCheck();
    }, 15000);
    this.service.getOrder(this.orderId).pipe(
      timeout({ first: 15000 }),
      finalize(() => {
        if (this.loadWatchdog) clearTimeout(this.loadWatchdog);
        this.loadWatchdog = undefined;
        this.loadActive = false;
        this.loading.set(false);
        this.cdr.markForCheck();
      }),
    ).subscribe({
      next: (order) => { this.order.set(order); this.cdr.markForCheck(); },
      error: (err: unknown) => {
        this.loadError.set(err instanceof TimeoutError
          ? 'Loading lab order timed out. Please try again.'
          : errorMessage(err as HttpErrorResponse));
        this.cdr.markForCheck();
      },
    });
  }
  submit(): void {
    this.submitted = true;
    if (!this.orderId) {
      this.toast.error('Invalid lab order.');
      return;
    }
    const result = this.result();
    if (!result.result_value.trim()) {
      this.toast.error('Result value is required.');
      return;
    }
    if (this.submitting()) return;
    if (!this.order() || String(this.order()?.status).toUpperCase() !== 'PROCESSING') {
      this.toast.error('A result can only be entered for a PROCESSING order.');
      return;
    }
    this.submitting.set(true);
    this.validationErrors.set({});
    const payload = {
      result_value: result.result_value,
      ...(result.flag ? { flag: result.flag } : {}),
      ...(result.remarks ? { remarks: result.remarks } : {}),
    };
    this.service.enterResult(this.orderId, payload).subscribe({
      next: () => { this.submitting.set(false); this.toast.success('Lab result submitted.'); void this.router.navigate(['/lab/results']); },
      error: (err: HttpErrorResponse) => { this.submitting.set(false); this.validationErrors.set(fieldErrors(err)); this.toast.error(errorMessage(err)); },
    });
  }
  validationEntries(): [string, string][] { return Object.entries(this.validationErrors()); }
}
