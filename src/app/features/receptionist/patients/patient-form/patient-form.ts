import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Loader } from '../../../../shared/components/loader/loader';
import { PageHeader } from '../../../../shared/components/page-header/page-header';
import { ToastService } from '../../../../shared/components/toast/toast.service';
import { errorMessage, fieldErrors } from '../../../../shared/utils/api-error';
import { todayIso } from '../../../../shared/utils/dates';
import { controlError, notInFuture, phoneNumber } from '../../../../shared/utils/forms';
import { PatientInput } from '../../models/receptionist.model';
import { PatientService } from '../../services/patient.service';

type Field = keyof PatientInput;

@Component({
  selector: 'app-patient-form',
  imports: [ReactiveFormsModule, RouterLink, PageHeader, Loader],
  templateUrl: './patient-form.html',
  styleUrl: './patient-form.scss',
})
export class PatientForm {
  private patients = inject(PatientService);
  private router = inject(Router);
  private toast = inject(ToastService);

  // /reception/patients/new has no id (register), .../12/edit has one (edit)
  private id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id')) || null;
  isEdit = this.id !== null;

  genders = ['Male', 'Female', 'Other'];
  bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  today = todayIso();

  form = inject(FormBuilder).nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    dob: ['', [Validators.required, notInFuture]],
    gender: ['', Validators.required],
    phone: ['', [Validators.required, phoneNumber]],
    email: ['', Validators.email],
    blood_group: [''],
    address: [''],
  });

  loading = signal(this.isEdit);
  saving = signal(false);
  loadError = signal('');

  constructor() {
    if (this.id !== null) {
      this.patients
        .getPatient(this.id)
        .pipe(finalize(() => this.loading.set(false)))
        .subscribe({
          next: (patient) => this.form.patchValue(patient),
          error: (err: HttpErrorResponse) => this.loadError.set(errorMessage(err)),
        });
    }
  }

  errorOf(name: Field): string {
    return controlError(this.form.controls[name as keyof typeof this.form.controls]);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const data = this.form.getRawValue();
    const request =
      this.id !== null
        ? this.patients.updatePatient(this.id, data)
        : this.patients.createPatient(data);

    this.saving.set(true);
    request.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: (patient) => {
        this.toast.success(this.isEdit ? 'Patient details updated.' : `${patient.name} is registered.`);
        this.router.navigate(['/reception/patients', patient.patient_id]);
      },
      error: (err: HttpErrorResponse) => this.showServerErrors(err),
    });
  }

  private showServerErrors(err: HttpErrorResponse): void {
    let shown = false;

    for (const [name, message] of Object.entries(fieldErrors(err))) {
      const control = this.form.get(name);
      if (control) {
        control.setErrors({ server: message });
        control.markAsTouched();
        shown = true;
      }
    }
    if (!shown) {
      this.toast.error(errorMessage(err));
    }
  }
}