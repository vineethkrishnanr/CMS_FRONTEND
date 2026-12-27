import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { ToastService } from '../../../../shared/components/toast/toast.service';
import { errorMessage, fieldErrors } from '../../../../shared/utils/api-error';
import { Medicine } from '../../models/pharmacy.model';
import { PharmacyService } from '../../services/pharmacy.service';

@Component({
  imports: [FormsModule],
  selector: 'app-batch-form',
  styleUrl: './batch-form.scss',
  templateUrl: './batch-form.html',
})
export class BatchForm {
  private route = inject(ActivatedRoute);
  private service = inject(PharmacyService);
  private toast = inject(ToastService);
  private router = inject(Router);
  id = Number(this.route.snapshot.paramMap.get('id')) || null;
  medicines = signal<Medicine[]>([]);
  form = signal({ medicine: null as number | null, batch_number: '', expiry_date: '', quantity_received: 0, purchase_price: '', selling_price: '' });
  validationErrors = signal<Record<string, string>>({});
  medicinesError = signal('');
  submitting = signal(false);
  loading = signal(false);
  loadError = signal('');
  loaded = signal(false);
  constructor() {
    this.service.getMedicines().subscribe({
      next: (items) => { this.medicines.set(items); this.medicinesError.set(''); },
      error: (err: HttpErrorResponse) => this.medicinesError.set(errorMessage(err)),
    });
    if (this.id) this.loadBatch();
  }
  loadBatch(): void {
    if (!this.id) return;
    this.loading.set(true);
    this.loadError.set('');
    this.loaded.set(false);
    this.service.getBatch(this.id).subscribe({
      next: (batch) => {
        this.form.set({
          medicine: null,
          batch_number: String(batch.batch_number ?? ''),
          expiry_date: String(batch.expiry_date ?? ''),
          quantity_received: 0,
          purchase_price: String(batch.purchase_price ?? ''),
          selling_price: String(batch.selling_price ?? ''),
        });
        this.loaded.set(true);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.loadError.set(errorMessage(err));
        this.loading.set(false);
      },
    });
  }
  submit(): void {
    if (this.id && (!this.loaded() || this.loading() || !!this.loadError())) return;
    if (this.submitting()) return;
    this.submitting.set(true);
    this.validationErrors.set({});
    const form = this.form();
    if (this.id) {
      const payload = { batch_number: form.batch_number, expiry_date: form.expiry_date, purchase_price: form.purchase_price, selling_price: form.selling_price };
      this.service.updateBatch(this.id, payload).subscribe({ next: () => { this.submitting.set(false); this.toast.success('Batch updated'); void this.router.navigate(['/pharmacy/batches']); }, error: (err: HttpErrorResponse) => { this.submitting.set(false); this.validationErrors.set(fieldErrors(err)); this.toast.error(errorMessage(err)); } });
      return;
    }
    if (!form.medicine) { this.submitting.set(false); this.toast.error('Medicine is required.'); return; }
    if (!Number.isInteger(Number(form.quantity_received)) || Number(form.quantity_received) < 1) { this.submitting.set(false); this.toast.error('Quantity received must be at least 1.'); return; }
    const payload = { medicine: form.medicine, batch_number: form.batch_number, expiry_date: form.expiry_date, quantity_received: Number(form.quantity_received), purchase_price: form.purchase_price, selling_price: form.selling_price };
    this.service.createBatch(payload).subscribe({ next: () => { this.submitting.set(false); this.toast.success('Batch created'); void this.router.navigate(['/pharmacy/batches']); }, error: (err: HttpErrorResponse) => { this.submitting.set(false); this.validationErrors.set(fieldErrors(err)); this.toast.error(errorMessage(err)); } });
  }
  validationEntries(): [string, string][] { return Object.entries(this.validationErrors()); }
}
