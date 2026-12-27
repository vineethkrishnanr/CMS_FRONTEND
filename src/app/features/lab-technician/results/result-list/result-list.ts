import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { ToastService } from '../../../../shared/components/toast/toast.service';
import { errorMessage, fieldErrors } from '../../../../shared/utils/api-error';
import { LabResult } from '../../models/lab.model';
import { LabService } from '../../services/lab.service';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-result-list',
  styleUrl: './result-list.scss',
  templateUrl: './result-list.html',
})
export class ResultList {
  private service = inject(LabService);
  private toast = inject(ToastService);
  results = signal<LabResult[]>([]);
  loading = signal(true);
  error = signal('');
  amending = signal<LabResult | null>(null);
  editing = signal<LabResult | null>(null);
  actionBusy = signal(false);
  amendForm = { new_value: '', reason: '', amendment_type: '' as '' | 'CORRECTION' | 'RECHECK', flag: '' as '' | 'NORMAL' | 'LOW' | 'HIGH' | 'CRITICAL' };
  editForm = { result_value: '', flag: '' as '' | 'NORMAL' | 'LOW' | 'HIGH' | 'CRITICAL', remarks: '' };
  validationErrors = signal<Record<string, string>>({});
  constructor() { this.load(); }
  load(): void { this.error.set(''); this.loading.set(true); this.service.getResults().subscribe({ next: (items) => { this.results.set(items); this.loading.set(false); }, error: (err) => { this.error.set(errorMessage(err)); this.loading.set(false); } }); }
  id(result: LabResult): number {
    const id = Number(result.lab_result_id);
    return Number.isFinite(id) && id > 0 ? id : 0;
  }
  verified(result: LabResult): boolean {
    return result.is_locked === true;
  }
  status(result: LabResult): string { return this.verified(result) ? 'Verified' : 'Unverified'; }
  verify(result: LabResult): void {
    const id = this.id(result);
    if (!id || this.verified(result)) return;
    if (!confirm('Verify and lock this result?') || this.actionBusy()) return;
    this.actionBusy.set(true);
    this.service.verifyResult(id).subscribe({
      next: () => { this.actionBusy.set(false); this.toast.success('Result verified'); this.load(); },
      error: (err: HttpErrorResponse) => { this.actionBusy.set(false); this.toast.error(errorMessage(err)); },
    });
  }
  amend(result: LabResult): void {
    if (!this.verified(result)) return;
    this.editing.set(null);
    this.validationErrors.set({});
    this.amending.set(result);
    this.amendForm = { new_value: String(result['result_value'] ?? result['result'] ?? ''), reason: '', amendment_type: '', flag: '' };
  }
  edit(result: LabResult): void {
    if (this.verified(result)) return;
    this.amending.set(null);
    this.validationErrors.set({});
    this.editing.set(result);
    this.editForm = {
      result_value: String(result.result_value ?? result['result'] ?? ''),
      flag: (result.flag as '' | 'NORMAL' | 'LOW' | 'HIGH' | 'CRITICAL') || '',
      remarks: result.remarks ?? '',
    };
  }
  saveEdit(): void {
    const result = this.editing();
    if (!result || !this.editForm.result_value.trim()) { this.toast.error('Result value is required.'); return; }
    if (this.actionBusy()) return;
    this.actionBusy.set(true);
    this.validationErrors.set({});
    const payload = {
      result_value: this.editForm.result_value,
      remarks: this.editForm.remarks,
      ...(this.editForm.flag ? { flag: this.editForm.flag } : {}),
    };
    this.service.updateResult(this.id(result), payload).subscribe({
      next: () => { this.actionBusy.set(false); this.toast.success('Unverified result updated'); this.editing.set(null); this.load(); },
      error: (err: HttpErrorResponse) => { this.actionBusy.set(false); this.validationErrors.set(fieldErrors(err)); this.toast.error(errorMessage(err)); },
    });
  }
  saveAmend(): void {
    const result = this.amending();
    if (!result || !this.amendForm.reason.trim() || !this.amendForm.amendment_type || !this.amendForm.new_value.trim()) {
      this.toast.error('New value, reason and amendment type are required.');
      return;
    }
    if (this.actionBusy()) return;
    this.actionBusy.set(true);
    this.validationErrors.set({});
    const payload = { new_value: this.amendForm.new_value, reason: this.amendForm.reason, amendment_type: this.amendForm.amendment_type, ...(this.amendForm.flag ? { flag: this.amendForm.flag } : {}) };
    this.service.amendResult(this.id(result), payload).subscribe({
      next: () => { this.actionBusy.set(false); this.toast.success('Verified result amended'); this.amending.set(null); this.load(); },
      error: (err: HttpErrorResponse) => { this.actionBusy.set(false); this.validationErrors.set(fieldErrors(err)); this.toast.error(errorMessage(err)); },
    });
  }
  validationEntries(): [string, string][] { return Object.entries(this.validationErrors()); }
  value(record: LabResult, keys: string[]): unknown { for (const key of keys) if (record[key] != null) return record[key]; return '—'; }
}
