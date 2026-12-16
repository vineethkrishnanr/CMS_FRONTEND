import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Role, ROLE_LABELS } from '../../../../core/auth/auth.model';
import { Loader } from '../../../../shared/components/loader/loader';
import { PageHeader } from '../../../../shared/components/page-header/page-header';
import { ToastService } from '../../../../shared/components/toast/toast.service';
import { errorMessage, fieldErrors } from '../../../../shared/utils/api-error';
import { AdminService } from '../../services/admin.service';
import { controlError } from '../../../../shared/utils/forms';

type Field =
  | 'username'
  | 'password'
  | 'first_name'
  | 'last_name'
  | 'email'
  | 'role'
  | 'phone'
  | 'address'
  | 'consultation_fee';

@Component({
  selector: 'app-user-form',
  imports: [ReactiveFormsModule, RouterLink, PageHeader, Loader],
  templateUrl: './user-form.html',
  styleUrl: './user-form.scss',
})
export class UserForm {
  private admin = inject(AdminService);
  private router = inject(Router);
  private toast = inject(ToastService);

  // /admin/users/new has no id (create), /admin/users/5/edit has one (edit)
  private id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id')) || null;
  isEdit = this.id !== null;

  roleLabels = ROLE_LABELS;
  roles = Object.keys(ROLE_LABELS) as Role[];

  form = inject(FormBuilder).nonNullable.group({
    username: ['', [Validators.required, Validators.maxLength(150)]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    first_name: ['', Validators.required],
    last_name: ['', Validators.required],
    email: ['', Validators.email],
    role: ['' as Role | '', Validators.required],
    phone: ['', Validators.maxLength(15)],
    address: [''],
    consultation_fee: [''],
  });

  isDoctor = signal(false);
  loading = signal(this.isEdit);
  saving = signal(false);
  loadError = signal('');

  constructor() {
    this.form.controls.role.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((role) => this.syncFee(role));

    if (this.id !== null) {
      this.form.controls.username.disable();
      this.form.controls.password.disable();
      this.form.controls.role.disable();
      this.load(this.id);
    }
  }

  // Only doctors have a consultation fee, and for them it is required
  private syncFee(role: Role | ''): void {
    const fee = this.form.controls.consultation_fee;
    const doctor = role === 'DOCTOR';

    this.isDoctor.set(doctor);
    fee.setValidators(doctor ? [Validators.required, Validators.min(0)] : []);
    if (!doctor) fee.setValue('');
    fee.updateValueAndValidity();
  }

  private load(id: number): void {
    this.admin
      .getUser(id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (user) => {
          this.form.patchValue({
            ...user,
            consultation_fee: user.consultation_fee ?? '',
          });
          this.syncFee(user.role);
        },
        error: (err: HttpErrorResponse) => this.loadError.set(errorMessage(err)),
      });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();
    const fee = this.isDoctor() ? { consultation_fee: Number(v.consultation_fee) } : {};
    const person = {
      first_name: v.first_name,
      last_name: v.last_name,
      email: v.email,
      phone: v.phone,
      address: v.address,
    };

    const request =
      this.id !== null
        ? this.admin.updateUser(this.id, { ...person, ...fee })
        : this.admin.createUser({
            ...person,
            ...fee,
            username: v.username,
            password: v.password,
            role: v.role as Role,
          });

    this.saving.set(true);
    request.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: () => {
        this.toast.success(this.isEdit ? 'Staff member updated.' : 'Staff member created.');
        this.router.navigate(['/admin/users']);
      },
      error: (err: HttpErrorResponse) => this.showServerErrors(err),
    });
  }

  // Put Django's messages under the matching fields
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

  errorOf(name: Field): string {
    return controlError(this.form.controls[name]);
  }
}