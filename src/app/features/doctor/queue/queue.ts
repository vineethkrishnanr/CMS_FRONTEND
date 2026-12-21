import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { catchError, merge, of, startWith, Subject, switchMap, tap } from 'rxjs';
import { Loader } from '../../../shared/components/loader/loader';
import { PageHeader } from '../../../shared/components/page-header/page-header';
import { StatusBadge } from '../../../shared/components/status-badge/status-badge';
import { ToastService } from '../../../shared/components/toast/toast.service';
import { errorMessage } from '../../../shared/utils/api-error';
import { ageFrom, formatTime, todayIso } from '../../../shared/utils/dates';
import { QueueItem } from '../models/doctor.model';
import { DoctorService } from '../services/doctor.service';

// How each token status is written and coloured on screen
const TOKEN_DISPLAY: Record<string, { label: string; tone: 'success' | 'warning' | 'info' | 'neutral' }> = {
  WAITING: { label: 'Waiting', tone: 'warning' },
  IN_PROGRESS: { label: 'In consultation', tone: 'info' },
  COMPLETED: { label: 'Completed', tone: 'success' },
};

@Component({
  selector: 'app-queue',
  imports: [ReactiveFormsModule, RouterLink, PageHeader, StatusBadge, Loader],
  templateUrl: './queue.html',
  styleUrl: './queue.scss',
})
export class Queue {
  private service = inject(DoctorService);
  private toast = inject(ToastService);
  private router = inject(Router);
  private reload$ = new Subject<void>();

  time = formatTime;
  age = ageFrom;
  today = todayIso();

  filters = inject(FormBuilder).nonNullable.group({
    date: todayIso(),
    status: 'active', // active = waiting + in consultation
  });

  list = signal<QueueItem[]>([]);
  loading = signal(true);
  error = signal('');
  startingId = signal<number | null>(null); // appointment whose consultation is being created

  constructor() {
    // Load again whenever a filter changes, or when "Refresh" / "Try again" is pressed
    merge(this.filters.valueChanges, this.reload$)
      .pipe(
        startWith(null),
        tap(() => {
          this.loading.set(true);
          this.error.set('');
        }),
        switchMap(() => {
          const { date, status } = this.filters.getRawValue();
          return this.service.getQueue(date, status).pipe(
            catchError(() => {
              this.error.set('Could not load the queue. Check your connection and try again.');
              return of([] as QueueItem[]);
            }),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe((items) => {
        this.list.set(items);
        this.loading.set(false);
      });
  }

  display(status: string) {
    return TOKEN_DISPLAY[status] ?? { label: status, tone: 'neutral' as const };
  }

  // The "Start" button only makes sense for a paid (CONFIRMED) appointment of today
  canStart(item: QueueItem): boolean {
    return (
      !item.consultation_id &&
      item.appointment_status === 'CONFIRMED' &&
      item.token_date === this.today
    );
  }

  refresh(): void {
    this.reload$.next();
  }

  setToday(): void {
    this.filters.controls.date.setValue(todayIso());
  }

  start(item: QueueItem): void {
    this.startingId.set(item.appointment_id);
    this.service.startConsultation(item.appointment_id).subscribe({
      next: (consultation: { consultation_id: any; }) =>
        this.router.navigate(['/doctor/consultations', consultation.consultation_id]),
      error: (err: HttpErrorResponse) => {
        this.startingId.set(null);
        this.toast.error(errorMessage(err));
      },
    });
  }
}