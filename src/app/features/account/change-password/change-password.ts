import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { PageHeader } from '../../../shared/components/page-header/page-header';
import { ToastService } from '../../../shared/components/toast/toast.service';
import { errorMessage, fieldErrors } from '../../../shared/utils/api-error';
import { controlError, fieldsMatch } from '../../../shared/utils/forms';
import { AccountService } from '../services/account.service';

type Field = 'old_password' | 'new_password' | 'confirm';

@Component({
  selector: 'app-change-password',
  imports: [ReactiveFormsModule, RouterLink, PageHeader],
  templateUrl: './change-password.html',
  styleUrl: './change-password.scss',
})
export class ChangePassword {
  private account = inject(AccountService);
  private router = inject(Router);
  private toast = inject(ToastService);

  form = inject(FormBuilder).nonNullable.group(
    {
      old_password: ['', Validators.required],
      new_password: ['', [Validators.required, Validators.minLength(8)]],
      confirm: ['', Validators.required],
    },
    { validators: fieldsMatch('new_password', 'confirm') },
  );

  saving = signal(false);

  errorOf(name: Field): string {
    return controlError(this.form.controls[name]);
  }

  mismatch(): boolean {
    return this.form.controls.confirm.touched && this.form.hasError('mismatch');
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { old_password, new_password } = this.form.getRawValue();

    this.saving.set(true);
    this.account
      .changePassword({ old_password, new_password })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          this.toast.success('Your password has been changed.');
          this.router.navigate(['/account/profile']);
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