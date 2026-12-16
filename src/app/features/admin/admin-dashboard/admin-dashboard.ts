import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { Role, ROLE_LABELS } from '../../../core/auth/auth.model';
import { Loader } from '../../../shared/components/loader/loader';
import { PageHeader } from '../../../shared/components/page-header/page-header';
import { errorMessage } from '../../../shared/utils/api-error';
import { DashboardStats } from '../models/admin.model';
import { AdminService } from '../services/admin.service';

@Component({
  selector: 'app-admin-dashboard',
  imports: [PageHeader, Loader],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.scss',
})
export class AdminDashboard {
  private admin = inject(AdminService);

  stats = signal<DashboardStats | null>(null);
  loading = signal(true);
  error = signal('');

  // One row per role, with a bar width relative to the biggest team
  roleRows = computed(() => {
    const stats = this.stats();
    if (!stats) return [];

    const entries = Object.entries(stats.active_staff_by_role) as [Role, number][];
    const max = Math.max(1, ...entries.map(([, count]) => count));

    return entries.map(([role, count]) => ({
      label: ROLE_LABELS[role],
      count,
      percent: (count / max) * 100,
    }));
  });

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');

    this.admin
      .getDashboard()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (stats) => this.stats.set(stats),
        error: (err: HttpErrorResponse) => this.error.set(errorMessage(err)),
      });
  }
}