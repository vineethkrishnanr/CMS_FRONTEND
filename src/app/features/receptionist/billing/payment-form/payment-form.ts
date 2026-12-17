import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, effect, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { ToastService } from '../../../../shared/components/toast/toast.service';
import { errorMessage, fieldErrors } from '../../../../shared/utils/api-error';
import { controlError } from '../../../../shared/utils/forms';
import { Bill, PAYMENT_METHOD_LABELS, PaymentMethod } from '../../models/receptionist.model';
import { BillingService } from '../../services/billing.service';

type Field = 'amount' | 'payment_method' | 'transaction_reference';

@Component({
  selector: 'app-payment-form',
  imports: [CurrencyPipe, ReactiveFormsModule],
  templateUrl: './payment-form.html',
  styleUrl: './payment-form.scss',
})
export class PaymentForm {
  private billing = inject(BillingService);
  private toast = inject(ToastService);

  bill = input.required<Bill>();
  paid = output<Bill>();

  methodLabels = PAYMENT_METHOD_LABELS;
  methods = Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[];

  form = inject(FormBuilder).nonNullable.group({
    amount: [0, [Validators.required, Validators.min(0.01)]],
    payment_method: ['CASH' as PaymentMethod, Validators.required],
    transaction_reference: [''],
  });

  needsReference = signal(false);
  saving = signal(false);

  constructor() {
    // Whenever the bill changes (for example after a part payment), suggest paying what is left
    effect(() => {
      const due = this.bill().balance_due;
      const amount = this.form.controls.amount;
      amount.setValidators([Validators.required, Validators.min(0.01), Validators.max(due)]);
      amount.setValue(due);
    });

    // Cash needs no reference; card, UPI and bank transfer do
    this.form.controls.payment_method.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((method) => this.syncReference(method));
  }

  private syncReference(method: PaymentMethod): void {
    const reference = this.form.controls.transaction_reference;
    const needed = method !== 'CASH';

    this.needsReference.set(needed);
    reference.setValidators(needed ? [Validators.required, Validators.maxLength(100)] : []);
    if (!needed) reference.setValue('');
    reference.updateValueAndValidity();
  }

  errorOf(name: Field): string {
    const control = this.form.controls[name];
    if (control.touched && control.hasError('max')) {
      return 'The amount cannot be more than the balance due.';
    }
    return controlError(control);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();

    this.saving.set(true);
    this.billing
      .payBill(this.bill().bill_id, {
        amount: Number(value.amount),
        payment_method: value.payment_method,
        transaction_reference: value.transaction_reference.trim(),
      })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: (updated) => {
          const confirmed = updated.status === 'PAID' && updated.bill_type === 'CONSULTATION';
          this.toast.success(
            confirmed
              ? 'Payment received. The appointment is confirmed and a token has been issued.'
              : 'Payment received.',
          );
          this.paid.emit(updated);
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