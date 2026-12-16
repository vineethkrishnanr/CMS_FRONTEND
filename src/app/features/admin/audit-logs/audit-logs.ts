import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { catchError, debounceTime, merge, of, startWith, Subject, switchMap, tap } from 'rxjs';
import { ROLE_LABELS } from '../../../core/auth/auth.model';
import { Loader } from '../../../shared/components/loader/loader';
import { PageHeader } from '../../../shared/components/page-header/page-header';
import { AuditLog } from '../models/admin.model';
import { AdminService } from '../services/admin.service';

const PAGE_SIZE = 50;

@Component({
  selector: 'app-audit-logs',
  imports: [DatePipe, ReactiveFormsModule, PageHeader, Loader],
  templateUrl: './audit-logs.html',
  styleUrl: './audit-logs.scss',
})
export class AuditLogs {
  private admin = inject(AdminService);
  private retry$ = new Subject<void>();

  roleLabels = ROLE_LABELS;

  filters = inject(FormBuilder).nonNullable.group({
    search: '',
    date_from: '',
    date_to: '',
  });

  logs = signal<AuditLog[]>([]);
  loading = signal(true);
  error = signal('');

  // The API sends every matching log at once, so we only draw the first rows
  visibleCount = signal(PAGE_SIZE);
  visible = computed(() => this.logs().slice(0, this.visibleCount()));

  constructor() {
    merge(this.filters.valueChanges, this.retry$)
      .pipe(
        startWith(null),
        debounceTime(300),
        tap(() => {
          this.loading.set(true);
          this.error.set('');
        }),
        switchMap(() =>
          this.admin.getAuditLogs(this.filters.getRawValue()).pipe(
            catchError(() => {
              this.error.set('Could not load the activity log. Please try again.');
              return of([] as AuditLog[]);
            }),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((logs) => {
        this.logs.set(logs);
        this.visibleCount.set(PAGE_SIZE);
        this.loading.set(false);
      });
  }

  retry(): void {
    this.retry$.next();
  }

  showMore(): void {
    this.visibleCount.update((count) => count + PAGE_SIZE);
  }
}