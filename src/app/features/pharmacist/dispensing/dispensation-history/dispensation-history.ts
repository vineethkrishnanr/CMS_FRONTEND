import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ToastService } from '../../../../shared/components/toast/toast.service';
import { Dispensation } from '../../models/pharmacy.model';
import { PharmacyService } from '../../services/pharmacy.service';
import { errorMessage } from '../../../../shared/utils/api-error';

@Component({
  imports: [FormsModule],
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
  constructor() { this.load(); }
  load(): void { this.error.set(''); this.loading.set(true); this.service.getDispensations(this.prescriptionItem ?? undefined).subscribe({ next: (items) => { this.dispensations.set(items); this.loading.set(false); }, error: (err) => { this.error.set(errorMessage(err)); this.loading.set(false); } }); }
  value(record: Dispensation, keys: string[]): unknown { for (const key of keys) if (record[key] != null) return record[key]; return '—'; }
}
