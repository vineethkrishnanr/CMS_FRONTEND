import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { catchError, merge, of, startWith, Subject, switchMap, tap } from 'rxjs';
import { Loader } from '../../../../shared/components/loader/loader';
import { PageHeader } from '../../../../shared/components/page-header/page-header';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';
import { ageFrom } from '../../../../shared/utils/dates';
import { Consultation } from '../../models/doctor.model';
import { DoctorService } from '../../services/doctor.service';

@Component({
  selector: 'app-consultation-list',
  imports: [ReactiveFormsModule, RouterLink, DatePipe, PageHeader, StatusBadge, Loader],
  templateUrl: './consultation-list.html',
  styleUrl: './consultation-list.scss',
})
export class ConsultationList {
  private service = inject(DoctorService);
  private reload$ = new Subject<void>();

  age = ageFrom;

  // These two are sent to Django
  filters = inject(FormBuilder).nonNullable.group({ finalized: '', date: '' });
  // This one is applied here in the browser (Django filters by patient id, not name)
  search = signal('');

  list = signal<Consultation[]>([]);
  loading = signal(true);
  error = signal('');

  visible = computed(() => {
    const term = this.search().trim().toLowerCase();
    if (!term) return this.list();
    return this.list().filter(
      (c) =>
        c.patient.name.toLowerCase().includes(term) ||
        c.diagnosis.toLowerCase().includes(term) ||
        c.patient.phone.includes(term),
    );
  });

  constructor() {
    merge(this.filters.valueChanges, this.reload$)
      .pipe(
        startWith(null),
        tap(() => {
          this.loading.set(true);
          this.error.set('');
        }),
        switchMap(() =>
          this.service.getConsultations(this.filters.getRawValue()).pipe(
            catchError(() => {
              this.error.set('Could not load consultations. Check your connection and try again.');
              return of([] as Consultation[]);
            }),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((items) => {
        this.list.set(items);
        this.loading.set(false);
      });
  }

  onSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
  }

  refresh(): void {
    this.reload$.next();
  }

  clear(): void {
    this.search.set('');
    this.filters.reset({ finalized: '', date: '' });
  }
}