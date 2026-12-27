import { ChangeDetectorRef, Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastService } from '../../../../shared/components/toast/toast.service';
import { errorMessage, fieldErrors } from '../../../../shared/utils/api-error';
import { HttpErrorResponse } from '@angular/common/http';
import { LabService } from '../../services/lab.service';
import { LabOrder, LabTest } from '../../models/lab.model';
import { catchError, finalize, map, of, switchMap, timeout, TimeoutError } from 'rxjs';

@Component({
  imports: [FormsModule, DatePipe],
  selector: 'app-sample-collect',
  styleUrl: './sample-collect.scss',
  templateUrl: './sample-collect.html',
})
export class SampleCollect {
  private route = inject(ActivatedRoute);
  private service = inject(LabService);
  private toast = inject(ToastService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  orderId = Number(this.route.snapshot.paramMap.get('id'));
  submitting = signal(false);
  loading = signal(true);
  loadError = signal('');
  order = signal<LabOrder | null>(null);
  test = signal<LabTest | null>(null);
  collection = signal({ sample_type: '', collected_at: '' });
  validationErrors = signal<Record<string, string>>({});
  private loadActive = false;
  private loadWatchdog?: ReturnType<typeof setTimeout>;

  constructor() {
    this.load();
  }

  load(): void {
    if (this.loadActive) return;
    if (!this.orderId) {
      this.loading.set(false);
      this.loadError.set('Invalid lab order ID.');
      this.cdr.markForCheck();
      return;
    }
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
      switchMap((order) => {
        this.order.set(order);
        const testId = Number(order.test);
        if (!Number.isFinite(testId) || testId <= 0) {
          return of({ order, test: null, catalogueError: 'Lab order has no valid test identifier.' });
        }
        return this.service.getTest(testId).pipe(
          timeout({ first: 15000 }),
          map((test) => ({
            order,
            test: Number(test.test_id) === testId ? test : null,
            catalogueError: Number(test.test_id) === testId ? '' : `Test #${testId} returned an unexpected test ID.`,
          })),
          catchError((testError: unknown) =>
            this.service.getTests().pipe(
              timeout({ first: 15000 }),
              map((tests) => {
                const test = tests.find((item) => Number(item.test_id) === testId) ?? null;
                return {
                  order,
                  test,
                  catalogueError: test
                    ? ''
                    : `Unable to load test #${testId}. ${errorMessage(testError as HttpErrorResponse)}`,
                };
              }),
              catchError((listError: unknown) => of({
                order,
                test: null,
                catalogueError: `Unable to load test #${testId}. ${errorMessage(listError as HttpErrorResponse)}`,
              })),
            ),
          ),
        );
      }),
      finalize(() => {
        if (this.loadWatchdog) clearTimeout(this.loadWatchdog);
        this.loadWatchdog = undefined;
        this.loadActive = false;
        this.loading.set(false);
        this.cdr.markForCheck();
      }),
    ).subscribe({
      next: ({ test, catalogueError }) => {
        this.test.set(test);
        this.collection.update((value) => ({ ...value, sample_type: test?.sample_type?.trim() || '' }));
        if (catalogueError) this.loadError.set(catalogueError);
        this.cdr.markForCheck();
      },
      error: (err: unknown) => {
        this.loadError.set(err instanceof TimeoutError
          ? 'Loading lab order timed out. Please try again.'
          : errorMessage(err as HttpErrorResponse));
        this.cdr.markForCheck();
      },
    });
  }

  canCollect(): boolean {
    const order = this.order();
    const test = this.test();
    return !!order
      && Number(order.lab_order_id) === this.orderId
      && String(order.status ?? '').toUpperCase() === 'ORDERED'
      && (!!order.test_name?.trim() || !!test?.test_name?.trim())
      && !!test?.sample_type?.trim()
      && !(order.samples ?? []).some((sample) => String(sample.status ?? '').toUpperCase() !== 'REJECTED');
  }

  testName(): string {
    return this.order()?.test_name?.trim() || this.test()?.test_name?.trim() || 'Unavailable';
  }

  submit(): void {
    if (!this.orderId || this.submitting() || !this.canCollect()) return;
    this.submitting.set(true);
    this.validationErrors.set({});
    const payload = {
      sample_type: this.collection().sample_type,
      ...(this.collection().collected_at ? { collected_at: new Date(this.collection().collected_at).toISOString() } : {}),
    };
    this.service.collectSample(this.orderId, payload).subscribe({
      next: () => {
        this.submitting.set(false);
        this.toast.success('Sample collection submitted.');
        void this.router.navigate(['/lab/samples']);
      },
      error: (err: HttpErrorResponse) => {
        this.submitting.set(false);
        this.validationErrors.set(fieldErrors(err));
        this.toast.error(errorMessage(err));
      },
    });
  }
  validationEntries(): [string, string][] { return Object.entries(this.validationErrors()); }
}
