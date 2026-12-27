import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ToastService } from '../../../../shared/components/toast/toast.service';
import { MedicineBatch } from '../../models/pharmacy.model';
import { PharmacyService } from '../../services/pharmacy.service';
import { errorMessage } from '../../../../shared/utils/api-error';
import { DatePipe } from '@angular/common';
import { Medicine } from '../../models/pharmacy.model';

@Component({
  imports: [FormsModule, RouterLink, DatePipe],
  selector: 'app-batch-list',
  styleUrl: './batch-list.scss',
  templateUrl: './batch-list.html',
})
export class BatchList {
  private service = inject(PharmacyService);
  private toast = inject(ToastService);
  batches = signal<MedicineBatch[]>([]);
  medicines = signal<Medicine[]>([]);
  loading = signal(true);
  error = signal('');
  days = 30;
  constructor() { this.loadMedicines(); this.load(); }
  loadMedicines(): void {
    this.service.getMedicines().subscribe({ next: (items) => this.medicines.set(items) });
  }
  medicineName(batch: MedicineBatch): string {
    const id = Number(batch.medicine);
    return this.medicines().find((medicine) => Number(medicine.medicine_id) === id)?.medicine_name ?? '—';
  }
  expiryDate(batch: MedicineBatch): string | null {
    const value = batch.expiry_date ?? (batch as unknown as Record<string, unknown>)['expiration_date'];
    return typeof value === 'string' || typeof value === 'number' ? String(value) : null;
  }
  load(): void {
    this.error.set('');
    this.loading.set(true);
    this.service.getBatches().subscribe({ next: (items) => { this.batches.set(items); this.loading.set(false); }, error: (err) => { this.error.set(errorMessage(err)); this.loading.set(false); } });
  }
  expiring(): void {
    this.error.set('');
    this.loading.set(true);
    this.service.getExpiring(Number(this.days) || 30).subscribe({ next: (items) => { this.batches.set(items); this.loading.set(false); }, error: (err) => { this.error.set(errorMessage(err)); this.loading.set(false); } });
  }
  batchId(batch: MedicineBatch): number | null {
    const data = batch as unknown as Record<string, unknown>;
    const id = Number(batch.id ?? batch.pk ?? data['batch_id']);
    return Number.isFinite(id) && id > 0 ? id : null;
  }
  delete(batch: MedicineBatch): void {
    const id = this.batchId(batch);
    if (!id) { this.toast.error('Batch ID is unavailable.'); return; }
    if (!confirm('Delete this batch?')) return;
    this.service.deleteBatch(id).subscribe({ next: () => { this.toast.success('Batch deleted'); this.load(); }, error: (err) => this.toast.error(errorMessage(err)) });
  }
  value(record: MedicineBatch, keys: string[]): unknown { for (const key of keys) if (record[key] != null) return record[key]; return '—'; }
}
