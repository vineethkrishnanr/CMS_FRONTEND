import { HttpErrorResponse } from '@angular/common/http';
import { afterNextRender, Component, ElementRef, inject, input, output, signal, viewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { ToastService } from '../../../../shared/components/toast/toast.service';
import { errorMessage, fieldErrors } from '../../../../shared/utils/api-error';
import { controlError, fieldsMatch } from '../../../../shared/utils/forms';
import { StaffUser } from '../../models/admin.model';
import { AdminService } from '../../services/admin.service';

@Component({
  selector: 'app-reset-password',
  imports: [ReactiveFormsModule],
  templateUrl: './reset-password.html',
  styleUrl: './reset-password.scss',
})
export class ResetPassword {
  private admin = inject(AdminService);
  private toast = inject(ToastService);

  user = input.required<StaffUser>();
  closed = output<void>();

  form = inject(FormBuilder).nonNullable.group(
    {
      new_password: ['', [Validators.required, Validators.minLength(8)]],
      confirm: ['', Validators.required],
    },
    { validators: fieldsMatch('new_password', 'confirm') },
  );

  saving = signal(false);

  private dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal?.());
  }

  passwordError(): string {
    return controlError(this.form.controls.new_password);
  }

  mismatch(): boolean {
    return this.form.controls.confirm.touched && this.form.hasError('mismatch');
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.admin
      .resetPassword(this.user().id, this.form.controls.new_password.value)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          this.toast.success(`Password reset for ${this.user().username}.`);
          this.closed.emit();
        },
        error: (err: HttpErrorResponse) => {
          const message = fieldErrors(err)['new_password'];
          if (message) {
            this.form.controls.new_password.setErrors({ server: message });
            this.form.controls.new_password.markAsTouched();
          } else {
            this.toast.error(errorMessage(err));
          }
        },
      });
  }
}