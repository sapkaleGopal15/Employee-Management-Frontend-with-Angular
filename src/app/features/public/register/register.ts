import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators, AbstractControl, ValidatorFn } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { OrganizationService } from '../../../core/services/organization.service';
import { Organization } from '../../../shared/models/organization.model';

const nonBlank: ValidatorFn = control =>
  typeof control.value === 'string' && !control.value.trim() ? { required: true } : null;
const matchPasswords: ValidatorFn = control =>
  control.get('password')?.value === control.get('confirmPassword')?.value ? null : { passwordMismatch: true };

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {
  private readonly fb = inject(FormBuilder);
  private readonly organizations = inject(OrganizationService);
  readonly saving = signal(false);
  readonly errorMessage = signal('');
  readonly createdOrganization = signal<Organization | null>(null);
  readonly showPassword = signal(false);
  readonly showConfirmation = signal(false);
  readonly industries = ['Technology', 'Finance', 'Healthcare', 'Education', 'Retail', 'Manufacturing', 'Services', 'Other'];
  readonly sizes = ['1–10', '11–50', '51–200', '201–500', '501+'];

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, nonBlank, Validators.minLength(2), Validators.maxLength(80)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
    phone: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
    industry: ['', Validators.required],
    size: ['', Validators.required],
    address: ['', Validators.maxLength(300)],
    administratorName: ['', [Validators.required, nonBlank, Validators.minLength(2), Validators.maxLength(80)]],
    administratorEmail: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(128)]],
    confirmPassword: ['', Validators.required]
  }, { validators: matchPasswords });

  get f() { return this.form.controls; }

  fieldError(control: AbstractControl, label: string): string {
    if (!control.touched || !control.errors) return '';
    if (control.hasError('required')) return label + ' is required.';
    if (control.hasError('email')) return 'Enter a valid email address.';
    if (control.hasError('pattern')) return 'Enter a 10-digit phone number.';
    if (control.hasError('minlength')) return 'Minimum ' + control.errors['minlength'].requiredLength + ' characters.';
    if (control.hasError('maxlength')) return 'Maximum ' + control.errors['maxlength'].requiredLength + ' characters.';
    return 'Please check this value.';
  }

  async register(): Promise<void> {
    if (this.saving()) return;
    this.errorMessage.set('');
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    this.saving.set(true);
    try {
      const organization = await this.organizations.register(this.form.getRawValue());
      this.createdOrganization.set(organization);
      this.form.reset();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      this.errorMessage.set(error instanceof Error ? error.message : 'Unable to register organization.');
    } finally {
      this.saving.set(false);
    }
  }
}
