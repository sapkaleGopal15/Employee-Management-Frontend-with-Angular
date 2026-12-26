import { Component, computed, inject, signal, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DestroyRef } from '@angular/core';
import { EmployeeService } from '../../../core/services/employee.service';
import { DepartmentService } from '../../../core/services/department.service';
import { DesignationService } from '../../../core/services/designation.service';
import { FeedbackService } from '../../../core/services/feedback.service';
import { Employee } from '../../../shared/models/employee.model';
import { EmploymentType } from '../../../shared/models/employment-type.model';
import { EmployeeStatus } from '../../../shared/models/employee-status.model';
import { Avatar } from '../../../shared/components/avatar/avatar';
import { Feedback } from '../../../shared/components/feedback/feedback';
import { fieldError, nonBlank, pastOrToday, localToday } from '../../../shared/utils/form-validation';

@Component({
  selector: 'app-employee-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, Avatar, Feedback],
  templateUrl: './employee-form.html',
  styleUrl: './employee-form.css'
})
export class EmployeeForm implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly employeeService = inject(EmployeeService);
  private readonly departmentService = inject(DepartmentService);
  private readonly designationService = inject(DesignationService);
  private readonly feedback = inject(FeedbackService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  readonly editingId = signal<number | null>(null);
  readonly notFound = signal(false);
  readonly saving = signal(false);
  readonly readingPhoto = signal(false);
  readonly image = signal('');
  readonly photoError = signal('');
  readonly today = localToday();
  readonly fieldError = fieldError;
  private photoVersion = 0;
  readonly employmentTypes: EmploymentType[] = ['FullTime', 'PartTime', 'Contract', 'Intern'];
  readonly statuses: EmployeeStatus[] = ['Active', 'Inactive', 'OnLeave'];
  readonly departments = toSignal(this.departmentService.departments$, { initialValue: [] });
  readonly designations = toSignal(this.designationService.designations$, { initialValue: [] });
  readonly form = this.fb.nonNullable.group({
    employeeCode: ['', [Validators.required, nonBlank, Validators.maxLength(20), Validators.pattern(/^[A-Za-z0-9-]+$/),
      (control: AbstractControl) => this.employeeService.isEmployeeCodeExists(String(control.value), this.editingId() ?? undefined) ? { duplicate: true } : null]],
    firstName: ['', [Validators.required, nonBlank, Validators.minLength(2), Validators.maxLength(50), Validators.pattern(/^(?=.*\p{L})[\p{L}\p{M} .'-]+$/u)]],
    lastName: ['', [Validators.required, nonBlank, Validators.maxLength(50), Validators.pattern(/^(?=.*\p{L})[\p{L}\p{M} .'-]+$/u)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(100),
      (control: AbstractControl) => this.employeeService.isEmailExists(String(control.value), this.editingId() ?? undefined) ? { duplicate: true } : null]],
    phone: ['', [Validators.pattern(/^\d{10}$/)]],
    dateOfBirth: ['', [pastOrToday]],
    gender: [''],
    departmentId: [0, [Validators.min(1)]],
    designationId: [0, [Validators.min(1)]],
    joiningDate: [this.today, [Validators.required, pastOrToday]],
    employmentType: this.fb.nonNullable.control<EmploymentType>('FullTime', Validators.required),
    status: this.fb.nonNullable.control<EmployeeStatus>('Active', Validators.required),
    address: ['', [Validators.maxLength(300)]]
  });
  readonly selectedDepartment = toSignal(this.form.controls.departmentId.valueChanges, { initialValue: 0 });
  readonly availableDepartments = computed(() => this.departments().filter(d => d.isActive));
  readonly availableDesignations = computed(() => this.designations().filter(
    d => d.isActive && d.departmentId === this.selectedDepartment() && this.availableDepartments().some(dep => dep.id === d.departmentId)
  ));

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      this.feedback.clear();
      this.photoVersion++;
      this.readingPhoto.set(false);
      this.photoError.set('');
      const rawId = params.get('id');
      this.editingId.set(rawId === null ? null : Number(rawId));
      this.notFound.set(false);
      this.form.reset({
        employeeCode: rawId === null ? this.employeeService.generateEmployeeCode() : '',
        departmentId: 0, designationId: 0, joiningDate: this.today, employmentType: 'FullTime', status: 'Active'
      });
      this.image.set('');
      if (rawId !== null) {
        const existing = this.employeeService.getEmployeeById(Number(rawId));
        if (!existing) { this.notFound.set(true); return; }
        const departmentAvailable = this.availableDepartments().some(d => d.id === existing.departmentId);
        const designationAvailable = departmentAvailable && this.designations().some(d =>
          d.id === existing.designationId && d.isActive && d.departmentId === existing.departmentId);
        this.form.patchValue({
          employeeCode: existing.employeeCode, firstName: existing.firstName,
          lastName: existing.lastName, email: existing.email, phone: existing.phone ?? '',
          dateOfBirth: existing.dateOfBirth ?? '', gender: existing.gender ?? '',
          departmentId: departmentAvailable ? existing.departmentId : 0,
          designationId: designationAvailable ? existing.designationId : 0,
          joiningDate: existing.joiningDate, employmentType: existing.employmentType,
          status: existing.status, address: existing.address ?? ''
        });
        this.image.set(existing.profileImage ?? '');
        if (!departmentAvailable || !designationAvailable) {
          this.feedback.error('The previous department or designation is inactive. Select an active assignment before saving.');
        }
      }
    });
  }
  get f() { return this.form.controls; }
  onDepartmentChange(): void { this.f.designationId.setValue(0); }

  selectPhoto(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    input.value = '';
    const version = ++this.photoVersion;
    this.photoError.set('');
    this.readingPhoto.set(false);
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 150 * 1024) {
      this.photoError.set('Choose a JPEG, PNG or WebP image up to 150 KB.');
      return;
    }
    const reader = new FileReader();
    this.readingPhoto.set(true);
    reader.onload = () => {
      if (version !== this.photoVersion) return;
      this.image.set(String(reader.result ?? ''));
      this.readingPhoto.set(false);
    };
    reader.onerror = () => {
      if (version !== this.photoVersion) return;
      this.photoError.set('Unable to read the image.');
      this.readingPhoto.set(false);
    };
    reader.readAsDataURL(file);
  }
  removePhoto(): void {
    this.photoVersion++;
    this.readingPhoto.set(false);
    this.image.set('');
    this.photoError.set('');
  }

  async save(): Promise<void> {
    if (this.saving() || this.readingPhoto() || this.notFound()) return;
    this.feedback.clear();
    this.form.markAllAsTouched();
    this.f.employeeCode.updateValueAndValidity();
    this.f.email.updateValueAndValidity();
    if (this.form.invalid) return;

    const values = this.form.getRawValue();
    if (!this.availableDepartments().some(d => d.id === values.departmentId) ||
        !this.availableDesignations().some(d => d.id === values.designationId)) {
      this.feedback.error('Select a valid active department and designation.');
      return;
    }
    if (values.dateOfBirth && values.dateOfBirth > values.joiningDate) {
      this.feedback.error('Date of birth must not be after the joining date.');
      return;
    }
    const employee: Omit<Employee, 'id'> = {
      ...values,
      employeeCode: values.employeeCode.trim(),
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      address: values.address.trim(),
      profileImage: this.image()
    };
    this.saving.set(true);
    try {
      const id = this.editingId();
      const saved = id === null
        ? this.employeeService.addEmployee({ ...employee, createdAt: new Date().toISOString() })
        : this.employeeService.updateEmployee(id, employee);
      this.feedback.success(id === null ? 'Employee added successfully.' : 'Employee updated successfully.');
      await this.router.navigate(['/employees/view', saved.id]);
    } catch (error) {
      this.feedback.error(error);
    } finally { this.saving.set(false); }
  }
}
