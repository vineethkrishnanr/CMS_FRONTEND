import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { catchError, debounceTime, merge, of, startWith, Subject, switchMap, tap } from 'rxjs';
import { Role, ROLE_LABELS } from '../../../../core/auth/auth.model';
import { Loader } from '../../../../shared/components/loader/loader';
import { PageHeader } from '../../../../shared/components/page-header/page-header';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';
import { StaffUser } from '../../models/admin.model';
import { AdminService } from '../../services/admin.service';

@Component({
  selector: 'app-user-list',
  imports: [DatePipe, ReactiveFormsModule, PageHeader, StatusBadge, Loader],
  templateUrl: './user-list.html',
  styleUrl: './user-list.scss',
})
export class UserList {
  private admin = inject(AdminService);
  private retry$ = new Subject<void>();

  roleLabels = ROLE_LABELS;
  roles = Object.keys(ROLE_LABELS) as Role[];

  filters = inject(FormBuilder).nonNullable.group({
    search: '',
    role: '',
    status: '',
  });

  users = signal<StaffUser[]>([]);
  loading = signal(true);
  error = signal('');

  constructor() {
    // Reload whenever a filter changes (or the user presses "Try again")
    merge(this.filters.valueChanges, this.retry$)
      .pipe(
        startWith(null),
        debounceTime(300),
        tap(() => {
          this.loading.set(true);
          this.error.set('');
        }),
        switchMap(() => {
          const { search, role, status } = this.filters.getRawValue();
          return this.admin.getUsers({ search, role, is_active: status }).pipe(
            catchError(() => {
              this.error.set('Could not load staff. Check your connection and try again.');
              return of([] as StaffUser[]);
            }),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe((users) => {
        this.users.set(users);
        this.loading.set(false);
      });
  }

  retry(): void {
    this.retry$.next();
  }

  fullName(user: StaffUser): string {
    return `${user.first_name} ${user.last_name}`.trim() || user.username;
  }
}