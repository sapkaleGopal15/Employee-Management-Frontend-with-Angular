import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export const nonBlank: ValidatorFn = (control: AbstractControl): ValidationErrors | null =>
  typeof control.value === 'string' && !control.value.trim() ? { required: true } : null;

export function localToday(): string {
  const now = new Date();
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0')].join('-');
}

export const pastOrToday: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value = control.value as string;
  if (!value) return null;
  const date = new Date(value + 'T00:00:00Z');
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value && value <= localToday()
    ? null : { invalidDate: true };
};

export function fieldError(control: AbstractControl, label: string): string {
  if (!control.touched || !control.errors) return '';
  if (control.hasError('required')) return label + ' is required.';
  if (control.hasError('email')) return 'Enter a valid email address.';
  if (control.hasError('minlength')) return 'Enter at least ' + control.errors['minlength'].requiredLength + ' characters.';
  if (control.hasError('maxlength')) return 'Use at most ' + control.errors['maxlength'].requiredLength + ' characters.';
  if (control.hasError('pattern')) return 'Enter a valid ' + label.toLowerCase() + '.';
  if (control.hasError('invalidDate')) return 'Enter a valid date that is not in the future.';
  if (control.hasError('duplicate')) return label + ' already exists.';
  if (control.hasError('invalidSelection')) return 'Select a valid option.';
  return 'Please check this value.';
}
