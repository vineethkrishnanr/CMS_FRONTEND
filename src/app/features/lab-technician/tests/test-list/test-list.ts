import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ToastService } from '../../../../shared/components/toast/toast.service';
import { errorMessage } from '../../../../shared/utils/api-error';
import { LabTest } from '../../models/lab.model';
import { LabService } from '../../services/lab.service';

@Component({
  imports: [RouterLink],
  selector: 'app-test-list',
  styleUrl: './test-list.scss',
  templateUrl: './test-list.html',
})
export class TestList {
  private service = inject(LabService);
  private toast = inject(ToastService);
  tests = signal<LabTest[]>([]);
  loading = signal(true);
  error = signal('');
  actionBusy = signal(false);
  constructor() { this.load(); }
  load(): void {
    this.error.set('');
    this.loading.set(true);
    this.service.getTests().subscribe({
      next: (items) => { this.tests.set(items); this.loading.set(false); },
      error: (err) => { this.error.set(errorMessage(err)); this.loading.set(false); },
    });
  }
  deactivate(test: LabTest): void {
    if (!test.is_active || this.actionBusy() || !confirm(`Deactivate ${test.test_name}?`)) return;
    this.actionBusy.set(true);
    this.service.updateTest(test.test_id, { is_active: false }).subscribe({
      next: () => { this.actionBusy.set(false); this.toast.success('Lab test deactivated'); this.load(); },
      error: (err) => { this.actionBusy.set(false); this.toast.error(errorMessage(err)); },
    });
  }
  value(record: LabTest, keys: string[]): unknown {
    const data = record as unknown as Record<string, unknown>;
    for (const key of keys) if (data[key] != null) return data[key];
    return '—';
  }
}
