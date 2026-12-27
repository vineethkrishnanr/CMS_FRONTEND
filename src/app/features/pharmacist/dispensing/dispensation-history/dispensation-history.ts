import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { ToastService } from '../../../../shared/components/toast/toast.service';
import { Dispensation } from '../../models/pharmacy.model';
import { PharmacyService } from '../../services/pharmacy.service';
import { errorMessage } from '../../../../shared/utils/api-error';

@Component({
  imports: [FormsModule, DatePipe],
  selector: 'app-dispensation-history',
  styleUrl: './dispensation-history.scss',
  templateUrl: './dispensation-history.html',
})
export class DispensationHistory {
  private service = inject(PharmacyService);
  private toast = inject(ToastService);
  dispensations = signal<Dispensation[]>([]);
  loading = signal(true);
  error = signal('');
  prescriptionItem: number | null = null;
  dispensationDate(record: Dispensation): string | number | Date | null {
    const data = record as unknown as Record<string, unknown>;
    const value = data['dispensed_at'] ?? data['created_at'] ?? data['dispensing_date'];
    return typeof value === 'string' || typeof value === 'number' || value instanceof Date ? value : null;
  }
  constructor() { this.load(); }
  load(): void { this.error.set(''); this.loading.set(true); this.service.getDispensations(this.prescriptionItem ?? undefined).subscribe({ next: (items) => { this.dispensations.set(items); this.loading.set(false); }, error: (err) => { this.error.set(errorMessage(err)); this.loading.set(false); } }); }
  value(record: Dispensation, keys: string[]): unknown { for (const key of keys) if (record[key] != null) return record[key]; return '—'; }
}
