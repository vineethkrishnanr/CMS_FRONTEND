import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastService } from '../../../../shared/components/toast/toast.service';
import { errorMessage, fieldErrors } from '../../../../shared/utils/api-error';
import { MedicineBatch, Prescription } from '../../models/pharmacy.model';
import { PharmacyService } from '../../services/pharmacy.service';
import { todayIso } from '../../../../shared/utils/dates';

@Component({
  imports: [FormsModule],
  selector: 'app-dispense-form',
  styleUrl: './dispense-form.scss',
  templateUrl: './dispense-form.html',
})
export class DispenseForm {
  private route = inject(ActivatedRoute);
  private service = inject(PharmacyService);
  private toast = inject(ToastService);
  private router = inject(Router);
  prescriptionId = Number(this.route.snapshot.paramMap.get('id'));
  batches = signal<MedicineBatch[]>([]);
  prescription = signal<Prescription | null>(null);
  loadingPrescription = signal(true);
  prescriptionError = signal('');
  prescriptionUnavailable = signal(false);
  loadingBatches = signal(true);
  batchError = signal('');
  selectedBatch = signal<number | null>(null);
  quantity = signal(1);
  validationErrors = signal<Record<string, string>>({});
  submitting = signal(false);
  private allBatches: MedicineBatch[] = [];

  constructor() {
    this.service.getPendingPrescriptions().subscribe({
      next: (items) => {
        const item = items.find((entry) => entry.prescription_item_id === this.prescriptionId) ?? null;
        this.prescription.set(item);
        this.prescriptionUnavailable.set(item === null);
        this.filterBatches();
        this.loadingPrescription.set(false);
      },
      error: (err) => {
        this.prescriptionError.set(errorMessage(err));
        this.loadingPrescription.set(false);
      },
    });
    this.service.getBatches().subscribe({
      next: (batches) => {
        this.allBatches = batches;
        this.filterBatches();
        this.loadingBatches.set(false);
      },
      error: (err) => {
        this.batchError.set(errorMessage(err));
        this.loadingBatches.set(false);
      },
    });
  }
  private filterBatches(): void {
    const prescription = this.prescription();
    const today = todayIso();
    this.batches.set(this.allBatches.filter((batch) => {
      const medicineMatches = prescription ? Number(batch.medicine) === Number(prescription.medicine) : false;
      const remaining = batch.quantity_remaining === undefined || batch.quantity_remaining === null ? 0 : Number(batch.quantity_remaining);
      return medicineMatches && !!batch.expiry_date && batch.expiry_date >= today && remaining > 0;
    }));
  }
  batchId(batch: MedicineBatch): number { return Number(batch.batch_id ?? batch.id ?? batch.pk); }
  stock(batch: MedicineBatch): number | null {
    const value = batch.quantity_remaining;
    return value === undefined || value === null ? null : Number(value);
  }
  selectedStock(): number | null {
    const batch = this.batches().find((item) => this.batchId(item) === this.selectedBatch());
    return batch ? this.stock(batch) : null;
  }
  pending(): number {
    const value = Number(this.prescription()?.quantity_pending);
    return Number.isFinite(value) && value > 0 ? value : 0;
  }
  selectBatch(value: number | null): void {
    this.selectedBatch.set(value);
    const stock = this.selectedStock();
    if (stock !== null) this.quantity.set(Math.min(this.pending(), stock));
  }
  submit(): void {
    if (this.submitting()) return;
    this.validationErrors.set({});
    if (this.loadingPrescription() || this.prescriptionUnavailable() || !this.prescription()) {
      this.toast.error(this.prescriptionError() || 'Prescription item is unavailable.');
      return;
    }
    if (!this.selectedBatch()) { this.toast.error('Select a batch.'); return; }
    const stock = this.selectedStock();
    const quantity = Number(this.quantity());
    if (!Number.isInteger(quantity) || quantity <= 0) { this.toast.error('Quantity must be a whole number greater than zero.'); return; }
    if (stock !== null && quantity > stock) { this.toast.error(`Quantity cannot exceed available stock (${stock}).`); return; }
    if (quantity > this.pending()) { this.toast.error(`Quantity cannot exceed pending quantity (${this.pending()}).`); return; }
    this.submitting.set(true);
    this.service.dispense({ prescription_item: this.prescriptionId, batch: this.selectedBatch()!, quantity_dispensed: quantity }).subscribe({
      next: () => {
        this.submitting.set(false);
        this.toast.success('Medicine dispensed.');
        void this.router.navigate(['/pharmacy/prescriptions']);
      },
      error: (err: HttpErrorResponse) => { this.submitting.set(false); this.validationErrors.set(fieldErrors(err)); this.toast.error(errorMessage(err)); },
    });
  }
  validationEntries(): [string, string][] { return Object.entries(this.validationErrors()); }
}
