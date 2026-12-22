import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  catchError,
  debounceTime,
  finalize,
  merge,
  of,
  startWith,
  Subject,
  switchMap,
  tap,
} from 'rxjs';
import { ConfirmDialog } from '../../../../shared/components/confirm-dialog/confirm-dialog';
import { Loader } from '../../../../shared/components/loader/loader';
import { PageHeader } from '../../../../shared/components/page-header/page-header';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';
import { ToastService } from '../../../../shared/components/toast/toast.service';
import { errorMessage } from '../../../../shared/utils/api-error';
import { formatTime, todayIso } from '../../../../shared/utils/dates';
import {
  Appointment,
  AppointmentStatus,
  Doctor,
  STATUS_DISPLAY,
} from '../../models/receptionist.model';
import { AppointmentService } from '../../services/appointment.service';
import { BillingService } from '../../services/billing.service';

const PAGE_SIZE = 50;

@Component({
  selector: 'app-appointment-list',
  imports: [DatePipe, ReactiveFormsModule, RouterLink, PageHeader, StatusBadge, Loader, ConfirmDialog],
  templateUrl: './appointment-list.html',
  styleUrl: './appointment-list.scss',
})
export class AppointmentList {
  private service = inject(AppointmentService);
  private billing = inject(BillingService);
  private router = inject(Router);
  private toast = inject(ToastService);
  private retry$ = new Subject<void>();

  display = STATUS_DISPLAY;
  statuses = Object.keys(STATUS_DISPLAY) as AppointmentStatus[];
  time = formatTime;

  // The list opens on today's appointments, which is what a receptionist needs first
  filters = inject(FormBuilder).nonNullable.group({
    date: todayIso(),
    doctor: '',
    status: '',
  });

  doctors = signal<Doctor[]>([]);
  list = signal<Appointment[]>([]);
  loading = signal(true);
  error = signal('');
  pending = signal<Appointment | null>(null); // the appointment waiting for cancel confirmation
  billingId = signal<number | null>(null); // the appointment whose services bill is being opened

  visibleCount = signal(PAGE_SIZE);
  visible = computed(() => this.list().slice(0, this.visibleCount()));

  constructor() {
    this.service.getDoctors().subscribe({
      next: (doctors) => this.doctors.set(doctors),
      error: () => this.doctors.set([]), // the doctor filter simply stays empty
    });

    merge(this.filters.valueChanges, this.retry$)
      .pipe(
        startWith(null),
        debounceTime(300),
        tap(() => {
          this.loading.set(true);
          this.error.set('');
        }),
        switchMap(() =>
          this.service.getAppointments(this.filters.getRawValue()).pipe(
            catchError(() => {
              this.error.set('Could not load appointments. Check your connection and try again.');
              return of([] as Appointment[]);
            }),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((appointments) => {
        // For one day, show the queue in time order. For all dates keep Django's newest-first order.
        const sorted = this.filters.controls.date.value
          ? [...appointments].sort((a, b) => a.start_time.localeCompare(b.start_time))
          : appointments;
        this.list.set(sorted);
        this.visibleCount.set(PAGE_SIZE);
        this.loading.set(false);
      });
  }

  setToday(): void {
    this.filters.controls.date.setValue(todayIso());
  }

  showAllDates(): void {
    this.filters.controls.date.setValue('');
  }

  retry(): void {
    this.retry$.next();
  }

  showMore(): void {
    this.visibleCount.update((count) => count + PAGE_SIZE);
  }

  confirmCancel(): void {
    const appointment = this.pending();
    if (!appointment) return;
    this.pending.set(null);

    this.service.cancelAppointment(appointment.appointment_id).subscribe({
      next: (updated) => {
        this.list.update((items) =>
          items.map((item) => (item.appointment_id === updated.appointment_id ? updated : item)),
        );
        this.toast.success('Appointment cancelled.');
      },
      error: (err: HttpErrorResponse) => this.toast.error(errorMessage(err)),
    });
  }

  // Opens the lab and medicine bill of a finished visit, creating it the first time
  openServicesBill(appointment: Appointment): void {
    this.billingId.set(appointment.appointment_id);

    this.billing
      .getBills({ appointment: String(appointment.appointment_id), bill_type: 'SERVICES' })
      .pipe(
        switchMap((bills) =>
          bills.length
            ? of(bills[0])
            : this.service
                .createServicesBill(appointment.appointment_id)
                .pipe(tap(() => this.toast.success('Lab and medicine bill created.'))),
        ),
        finalize(() => this.billingId.set(null)),
      )
      .subscribe({
        next: (bill) => this.router.navigate(['/reception/bills', bill.bill_id]),
        error: (err: HttpErrorResponse) => this.toast.error(errorMessage(err)),
      });
  }
}