import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ToastService } from '../../../../shared/components/toast/toast.service';
import { Medicine } from '../../models/pharmacy.model';
import { PharmacyService } from '../../services/pharmacy.service';
import { errorMessage } from '../../../../shared/utils/api-error';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-medicine-list',
  styleUrl: './medicine-list.scss',
  templateUrl: './medicine-list.html',
})
export class MedicineList {
  private service = inject(PharmacyService);
  private toast = inject(ToastService);
  medicines = signal<Medicine[]>([]);
  lowStock = signal<Medicine[]>([]);
  loading = signal(true);
  error = signal('');
  search = '';
  constructor() { this.load(); }
  load(): void {
    this.error.set('');
    this.loading.set(true);
    this.service.getMedicines().subscribe({ next: (items) => { this.medicines.set(items); this.loading.set(false); }, error: (err) => { this.error.set(errorMessage(err)); this.loading.set(false); } });
  }
  deactivate(medicine: Medicine): void {
    if (!medicine.is_active || !confirm(`Deactivate ${medicine.medicine_name}?`)) return;
    this.service.updateMedicine(medicine.medicine_id, { is_active: false }).subscribe({
      next: () => { this.toast.success('Medicine deactivated'); this.load(); },
      error: (err) => this.toast.error(errorMessage(err)),
    });
  }
  showLowStock(): void { this.error.set(''); this.loading.set(true); this.service.getLowStock().subscribe({ next: (items) => { this.medicines.set(items); this.loading.set(false); }, error: (err) => { this.error.set(errorMessage(err)); this.loading.set(false); } }); }
  showAll(): void { this.search = ''; this.load(); }
  visible(): Medicine[] {
    const term = this.search.trim().toLowerCase();
    if (!term) return this.medicines();
    return this.medicines().filter((medicine) =>
      [medicine.medicine_name, medicine.generic_name, medicine.strength, medicine.dosage_form]
        .some((value) => String(value ?? '').toLowerCase().includes(term)),
    );
  }
  value(record: Medicine, keys: string[]): unknown {
    const data = record as unknown as Record<string, unknown>;
    for (const key of keys) if (data[key] != null) return data[key];
    return '—';
  }
}
