import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ToastService } from '../../../../shared/components/toast/toast.service';
import { Prescription } from '../../models/pharmacy.model';
import { PharmacyService } from '../../services/pharmacy.service';
import { errorMessage } from '../../../../shared/utils/api-error';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-pending-prescriptions',
  styleUrl: './pending-prescriptions.scss',
  templateUrl: './pending-prescriptions.html',
})
export class PendingPrescriptions {
  private service = inject(PharmacyService);
  private toast = inject(ToastService);
  prescriptions = signal<Prescription[]>([]);
  loading = signal(true);
  error = signal('');
  patient: number | null = null;
  constructor() { this.load(); }
  load(): void { this.error.set(''); this.loading.set(true); this.service.getPendingPrescriptions(this.patient ?? undefined).subscribe({ next: (items) => { this.prescriptions.set(items); this.loading.set(false); }, error: (err) => { this.error.set(errorMessage(err)); this.loading.set(false); } }); }
  value(record: Prescription, keys: string[]): unknown {
    const data = record as unknown as Record<string, unknown>;
    for (const key of keys) if (data[key] != null) return data[key];
    return '—';
  }
}
