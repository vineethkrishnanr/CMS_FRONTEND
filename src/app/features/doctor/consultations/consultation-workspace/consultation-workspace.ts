import { HttpErrorResponse } from '@angular/common/http';
import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Observable, switchMap } from 'rxjs';
import { ConfirmDialog } from '../../../../shared/components/confirm-dialog/confirm-dialog';
import { Loader } from '../../../../shared/components/loader/loader';
import { PageHeader } from '../../../../shared/components/page-header/page-header';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';
import { ToastService } from '../../../../shared/components/toast/toast.service';
import { errorMessage, fieldErrors } from '../../../../shared/utils/api-error';
import { ageFrom, todayIso } from '../../../../shared/utils/dates';
import {
  Consultation, LabOrder, LabPriority, LabTest, Medicine, PrescriptionItem,
} from '../../models/doctor.model';
import { DoctorService } from '../../services/doctor.service';

interface PendingAction {
  title: string;
  message: string;
  confirmLabel: string;
  run: () => void;
}

@Component({
  selector: 'app-consultation-workspace',
  imports: [ReactiveFormsModule, RouterLink, DatePipe, PageHeader, StatusBadge, Loader, ConfirmDialog],
  templateUrl: './consultation-workspace.html',
  styleUrl: './consultation-workspace.scss',
})
export class ConsultationWorkspace {
  private route = inject(ActivatedRoute);
  private service = inject(DoctorService);
  private toast = inject(ToastService);
  private fb = inject(FormBuilder).nonNullable;

  id = Number(this.route.snapshot.paramMap.get('id'));
  today = todayIso();
  age = ageFrom;
  priorities: LabPriority[] = ['ROUTINE', 'URGENT', 'STAT'];

  consultation = signal<Consultation | null>(null);
  loading = signal(true);
  loadError = signal('');
  savingNotes = signal(false);
  busy = signal(false); // a prescription / lab / finalize request is running
  pending = signal<PendingAction | null>(null); // the confirmation dialog
  locked = computed(() => this.consultation()?.finalized ?? false);

  // ---- Notes form ----
  notes = this.fb.group({
    chief_complaint: '',
    examination: '',
    diagnosis: '',
    treatment_plan: '',
    follow_up_date: '',
  });

  // ---- Prescription form ----
  showRx = signal(false);
  editingRxId = signal<number | null>(null);
  editingRxName = signal('');
  rx = this.fb.group({
    medicine: [0, [Validators.min(1)]],
    dosage: ['', [Validators.required]],
    frequency: ['', [Validators.required]],
    duration: ['', [Validators.required]],
    quantity: [1, [Validators.required, Validators.min(1)]],
    instructions: '',
  });
  medicines = signal<Medicine[]>([]);
  medicineSearch = signal('');
  private selectedMedicine = toSignal(this.rx.controls.medicine.valueChanges, { initialValue: 0 });
  // Search results, but always keep the medicine that is already picked in the list
  shownMedicines = computed(() => {
    const term = this.medicineSearch().trim().toLowerCase();
    const selected = this.selectedMedicine();
    return this.medicines()
      .filter(
        (m) =>
          m.medicine_id === selected ||
          !term ||
          m.medicine_name.toLowerCase().includes(term) ||
          m.generic_name.toLowerCase().includes(term),
      )
      .slice(0, 50);
  });

  // ---- Lab order form ----
  showLab = signal(false);
  labTests = signal<LabTest[]>([]);
  lab = this.fb.group({
    test: [0, [Validators.min(1)]],
    priority: this.fb.control<LabPriority>('ROUTINE'),
  });

  constructor() {
    this.load();
    this.service.searchMedicines().subscribe({ next: (list) => this.medicines.set(list) });
    this.service.getLabTests().subscribe({ next: (list) => this.labTests.set(list) });
  }

  // ------------------------------------------------------------------ loading
  /** First load fills the notes form; later silent reloads only refresh the tables */
  private load(silent = false): void {
    if (!silent) this.loading.set(true);
    this.service.getConsultation(this.id).subscribe({
      next: (c) => {
        this.consultation.set(c);
        this.fillNotes(c);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.loadError.set(err.status === 404 ? 'Consultation not found.' : errorMessage(err));
        this.loading.set(false);
      },
    });
  }

  private refresh(): void {
    this.service.getConsultation(this.id).subscribe({ next: (c) => this.consultation.set(c) });
  }

  private fillNotes(c: Consultation): void {
    this.notes.patchValue({
      chief_complaint: c.chief_complaint,
      examination: c.examination,
      diagnosis: c.diagnosis,
      treatment_plan: c.treatment_plan,
      follow_up_date: c.follow_up_date ?? '',
    });
    this.notes.markAsPristine();
    if (c.finalized) this.notes.disable();
    else this.notes.enable();
  }

  // One readable message: Django field error first, then the general one
  private apiMessage(err: HttpErrorResponse): string {
    const first = Object.values(fieldErrors(err))[0];
    return first ?? errorMessage(err);
  }

  /** Runs a request, then shows a toast and reloads the tables */
  private run(request: Observable<unknown>, success: string, done?: () => void): void {
    this.busy.set(true);
    request.subscribe({
      next: () => {
        this.busy.set(false);
        this.toast.success(success);
        done?.();
        this.refresh();
      },
      error: (err: HttpErrorResponse) => {
        this.busy.set(false);
        this.toast.error(this.apiMessage(err));
      },
    });
  }

  // ------------------------------------------------------------------ notes
  private notesPayload() {
    const v = this.notes.getRawValue();
    return { ...v, follow_up_date: v.follow_up_date || null };
  }

  saveNotes(): void {
    this.savingNotes.set(true);
    this.service.updateConsultation(this.id, this.notesPayload()).subscribe({
      next: () => {
        this.savingNotes.set(false);
        this.notes.markAsPristine();
        this.toast.success('Notes saved.');
        this.refresh();
      },
      error: (err: HttpErrorResponse) => {
        this.savingNotes.set(false);
        this.toast.error(this.apiMessage(err));
      },
    });
  }

  askFinalize(): void {
    if (!this.notes.getRawValue().diagnosis.trim()) {
      this.toast.error('Enter a diagnosis before finalizing.');
      return;
    }
    this.confirm(
      'Finalize consultation?',
      'The notes, prescriptions and lab orders will be locked and the visit marked completed. This cannot be undone.',
      'Finalize',
      () => this.finalize(),
    );
  }

  private finalize(): void {
    this.busy.set(true);
    // Save the notes first, then lock the consultation
    this.service
      .updateConsultation(this.id, this.notesPayload())
      .pipe(switchMap(() => this.service.finalize(this.id)))
      .subscribe({
        next: () => {
          this.busy.set(false);
          this.toast.success('Consultation finalized.');
          this.load(true);
        },
        error: (err: HttpErrorResponse) => {
          this.busy.set(false);
          this.toast.error(this.apiMessage(err));
        },
      });
  }

  // ------------------------------------------------------------------ prescriptions
  openRx(): void {
    this.closeLab();
    this.editingRxId.set(null);
    this.rx.controls.medicine.enable();
    this.rx.reset({ medicine: 0, dosage: '', frequency: '', duration: '', quantity: 1, instructions: '' });
    this.medicineSearch.set('');
    this.showRx.set(true);
  }

  editRx(item: PrescriptionItem): void {
    this.closeLab();
    this.editingRxId.set(item.prescription_item_id);
    this.editingRxName.set(`${item.medicine_name} ${item.strength}`);
    this.rx.reset({
      medicine: item.medicine,
      dosage: item.dosage,
      frequency: item.frequency,
      duration: item.duration,
      quantity: item.quantity,
      instructions: item.instructions,
    });
    this.rx.controls.medicine.disable(); // the medicine itself can't be changed, only its details
    this.showRx.set(true);
  }

  closeRx(): void {
    this.showRx.set(false);
    this.editingRxId.set(null);
  }

  onMedicineSearch(event: Event): void {
    this.medicineSearch.set((event.target as HTMLInputElement).value);
  }

  submitRx(): void {
    if (this.rx.invalid) {
      this.rx.markAllAsTouched();
      return;
    }
    const v = this.rx.getRawValue();
    const editing = this.editingRxId();
    if (editing === null) {
      this.run(
        this.service.addPrescription({ consultation: this.id, ...v }),
        'Medicine added.',
        () => this.closeRx(),
      );
    } else {
      this.run(
        this.service.updatePrescription(editing, {
          dosage: v.dosage,
          frequency: v.frequency,
          duration: v.duration,
          quantity: v.quantity,
          instructions: v.instructions,
        }),
        'Prescription updated.',
        () => this.closeRx(),
      );
    }
  }

  removeRx(item: PrescriptionItem): void {
    this.confirm('Remove medicine?', `${item.medicine_name} will be removed from this prescription.`, 'Remove', () =>
      this.run(this.service.deletePrescription(item.prescription_item_id), 'Medicine removed.'),
    );
  }

  cancelRx(item: PrescriptionItem): void {
    this.confirm('Cancel medicine?', `${item.medicine_name} will be marked as cancelled.`, 'Cancel medicine', () =>
      this.run(this.service.cancelPrescription(item.prescription_item_id), 'Medicine cancelled.'),
    );
  }

  // ------------------------------------------------------------------ lab orders
  openLab(): void {
    this.closeRx();
    this.lab.reset({ test: 0, priority: 'ROUTINE' });
    this.showLab.set(true);
  }

  closeLab(): void {
    this.showLab.set(false);
  }

  submitLab(): void {
    if (this.lab.invalid) {
      this.lab.markAllAsTouched();
      return;
    }
    const v = this.lab.getRawValue();
    this.run(
      this.service.orderLabTest({ consultation: this.id, test: v.test, priority: v.priority }),
      'Lab test ordered.',
      () => this.closeLab(),
    );
  }

  cancelLab(order: LabOrder): void {
    this.confirm('Cancel lab test?', `${order.test_name} will be cancelled.`, 'Cancel test', () =>
      this.run(this.service.cancelLabOrder(order.lab_order_id), 'Lab test cancelled.'),
    );
  }

  // ------------------------------------------------------------------ dialog + helpers
  confirm(title: string, message: string, confirmLabel: string, run: () => void): void {
    this.pending.set({ title, message, confirmLabel, run });
  }

  onConfirmed(): void {
    const action = this.pending();
    this.pending.set(null);
    action?.run();
  }

  tone(status: string): 'success' | 'danger' | 'warning' | 'info' | 'neutral' {
    switch (status) {
      case 'DISPENSED':
      case 'COMPLETED':
      case 'VERIFIED':
        return 'success';
      case 'CANCELLED':
        return 'danger';
      case 'PRESCRIBED':
      case 'ORDERED':
        return 'warning';
      default:
        return 'info';
    }
  }

  text(status: string): string {
    const s = status.replaceAll('_', ' ').toLowerCase();
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  invalid(form: 'rx' | 'lab', name: string): boolean {
    const group: FormGroup = form === 'rx' ? this.rx : this.lab;
    const control = group.get(name);
    return !!control && control.invalid && control.touched;
  }
}