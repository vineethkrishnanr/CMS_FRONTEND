import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { todayIso } from './dates';

/** The message to show under a form field, or '' when there is nothing to show */
export function controlError(control: AbstractControl): string {
  const errors = control.errors;
  if (!control.touched || !errors) return '';

  if (errors['server']) return errors['server'];
  if (errors['required']) return 'This field is required.';
  if (errors['email']) return 'Enter a valid email address.';
  if (errors['minlength']) return `Use at least ${errors['minlength'].requiredLength} characters.`;
  if (errors['maxlength']) return `Use at most ${errors['maxlength'].requiredLength} characters.`;
  if (errors['min']) return 'Enter 0 or more.';
  if (errors['past']) return 'Choose today or a later date.';
  if (errors['future']) return 'This date cannot be in the future.';
  if (errors['phone']) return 'Enter a valid phone number (7 to 15 digits).';
  return 'This value is not valid.';
}

/** Form-level check: two fields must hold the same value (e.g. password and confirm) */
export function fieldsMatch(first: string, second: string): ValidatorFn {
  return (form: AbstractControl): ValidationErrors | null =>
    form.get(first)?.value === form.get(second)?.value ? null : { mismatch: true };
}

/** A YYYY-MM-DD date must not be after today */
export const notInFuture: ValidatorFn = (control) =>
  control.value && control.value > todayIso() ? { future: true } : null;

/** Digits only, 7 to 15 of them, with an optional + at the start */
export const phoneNumber: ValidatorFn = (control) =>
  !control.value || /^\+?\d{7,15}$/.test(control.value) ? null : { phone: true };
/** A YYYY-MM-DD date must not be before today */
export const notInPast: ValidatorFn = (control) =>
  control.value && control.value < todayIso() ? { past: true } : null;