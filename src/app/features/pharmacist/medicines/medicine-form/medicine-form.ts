import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { ToastService } from '../../../../shared/components/toast/toast.service';
import { errorMessage, fieldErrors } from '../../../../shared/utils/api-error';
import { signal } from '@angular/core';
import { PharmacyService } from '../../services/pharmacy.service';

@Component({
  imports: [FormsModule],
  selector: 'app-medicine-form',
  styleUrl: './medicine-form.scss',
  templateUrl: './medicine-form.html',
})
export class MedicineForm {
  private route = inject(ActivatedRoute);
  private service = inject(PharmacyService);
  private toast = inject(ToastService);
  private router = inject(Router);
  id = Number(this.route.snapshot.paramMap.get('id')) || null;
  medicine = signal({
    medicine_name: '',
    generic_name: '',
    strength: '',
    dosage_form: '',
    unit_price: '',
    reorder_level: null as number | null,
    is_active: true,
  });
  validationErrors = signal<Record<string, string>>({});
  loading = signal(true);
  loadError = signal('');
  submitting = signal(false);

  constructor() {
    this.loadMedicine();
  }

  loadMedicine(): void {
    this.loadError.set('');
    if (this.id) {
      this.loading.set(true);
      this.service.getMedicine(this.id).subscribe({
        next: (medicine) => {
          this.medicine.set({
            medicine_name: medicine.medicine_name,
            generic_name: medicine.generic_name,
            strength: medicine.strength,
            dosage_form: medicine.dosage_form,
            unit_price: medicine.unit_price,
            reorder_level: medicine.reorder_level ?? null,
            is_active: medicine.is_active,
          });
          this.loading.set(false);
        },
        error: (err) => {
          this.loading.set(false);
          this.loadError.set(errorMessage(err));
          this.toast.error(errorMessage(err));
        },
      });
    } else {
      this.loading.set(false);
      this.medicine.update((value) => ({ ...value, reorder_level: 0 }));
    }
  }

  submit(): void {
    if (this.loading() || this.submitting()) return;
    this.submitting.set(true);
    this.validationErrors.set({});
    const medicine = this.medicine();
    if (this.id && medicine.reorder_level === null) {
      this.submitting.set(false);
      this.toast.error('Reorder level could not be loaded. Refresh before saving.');
      return;
    }
    const payload = { ...medicine, reorder_level: Number(medicine.reorder_level) };
    const request = this.id
      ? this.service.updateMedicine(this.id, payload)
      : this.service.createMedicine(payload);
    request.subscribe({
      next: () => { this.submitting.set(false); this.toast.success(this.id ? 'Medicine updated' : 'Medicine created'); void this.router.navigate(['/pharmacy/medicines']); },
      error: (err: HttpErrorResponse) => {
        this.submitting.set(false);
        this.validationErrors.set(fieldErrors(err));
        this.toast.error(errorMessage(err));
      },
    });
  }
  validationEntries(): [string, string][] { return Object.entries(this.validationErrors()); }
}
