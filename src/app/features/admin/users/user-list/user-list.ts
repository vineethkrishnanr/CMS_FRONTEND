import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { catchError, debounceTime, merge, of, startWith, Subject, switchMap, tap } from 'rxjs';
import { Role, ROLE_LABELS } from '../../../../core/auth/auth.model';
import { ConfirmDialog } from '../../../../shared/components/confirm-dialog/confirm-dialog';
import { Loader } from '../../../../shared/components/loader/loader';
import { PageHeader } from '../../../../shared/components/page-header/page-header';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';
import { ToastService } from '../../../../shared/components/toast/toast.service';
import { errorMessage } from '../../../../shared/utils/api-error';
import { StaffUser } from '../../models/admin.model';
import { AdminService } from '../../services/admin.service';
import { ResetPassword } from '../reset-password/reset-password';

@Component({
  selector: 'app-user-list',
  imports: [DatePipe, ReactiveFormsModule, RouterLink, PageHeader, StatusBadge, Loader, ConfirmDialog,ResetPassword],
  templateUrl: './user-list.html',
  styleUrl: './user-list.scss',
})
export class UserList {
  private admin = inject(AdminService);
  private toast = inject(ToastService);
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
  pending = signal<StaffUser | null>(null); // the account waiting for confirmation
  resetting = signal<StaffUser | null>(null); // the account whose password is being reset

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

  confirmToggle(): void {
    const user = this.pending();
    if (!user) return;
    this.pending.set(null);

    this.admin.setActive(user.id, !user.is_active).subscribe({
      next: (updated) => {
        // Replace just this row, no need to reload the whole list
        this.users.update((list) => list.map((u) => (u.id === updated.id ? updated : u)));
        this.toast.success(`${this.fullName(updated)} ${updated.is_active ? 'activated' : 'deactivated'}.`);
      },
      error: (err: HttpErrorResponse) => this.toast.error(errorMessage(err)),
    });
  }

  fullName(user: StaffUser): string {
    return `${user.first_name} ${user.last_name}`.trim() || user.username;
  }
}