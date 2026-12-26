import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly route = inject(ActivatedRoute);

  readonly showPassword = signal(false);
  readonly isSubmitting = signal(false);
  readonly errorMessage = signal('');
  readonly loginForm = this.fb.nonNullable.group({
    organizationId: [
      this.route.snapshot.queryParamMap.get('organizationId')?.toUpperCase() ?? '',
      [Validators.required, Validators.pattern(/^ORG\d{3,}$/i)]
    ],
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(128)]],
    rememberMe: [false]
  });

  get organizationId() { return this.loginForm.controls.organizationId; }
  get password() { return this.loginForm.controls.password; }
  togglePassword(): void { this.showPassword.set(!this.showPassword()); }
  clearError(): void { this.errorMessage.set(''); }

  fillDemoCredentials(): void {
    this.loginForm.patchValue({ organizationId: 'ORG001', password: 'Admin@123' });
    this.clearError();
  }

  async onSubmit(): Promise<void> {
    if (this.isSubmitting()) return;
    this.clearError();
    this.loginForm.markAllAsTouched();
    if (this.loginForm.invalid) return;

    this.isSubmitting.set(true);
    let navigating = false;
    try {
      const response = await this.authService.login(this.loginForm.getRawValue());
      if (!response.success) {
        this.errorMessage.set(response.message);
        return;
      }
      this.loginForm.controls.password.setValue('');
      this.authService.enterWorkspace(this.route.snapshot.queryParamMap.get('returnUrl'));
      navigating = true;
    } catch (error) {
      this.errorMessage.set(error instanceof Error ? error.message : 'Unable to sign in.');
    } finally {
      if (!navigating) this.isSubmitting.set(false);
    }
  }
}
