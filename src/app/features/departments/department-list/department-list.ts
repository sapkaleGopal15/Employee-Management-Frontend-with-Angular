import { Component, computed, inject, signal, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { DepartmentService } from '../../../core/services/department.service';
import { EmployeeService } from '../../../core/services/employee.service';
import { DesignationService } from '../../../core/services/designation.service';
import { FeedbackService } from '../../../core/services/feedback.service';
import { Department } from '../../../shared/models/department.model';
import { ConfirmDialog } from '../../../shared/components/confirm-dialog/confirm-dialog';
import { Feedback } from '../../../shared/components/feedback/feedback';
import { fieldError, nonBlank } from '../../../shared/utils/form-validation';

@Component({
  selector: 'app-department-list',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, Feedback, ConfirmDialog],
  templateUrl: './department-list.html',
  styleUrl: './department-list.css'
})
export class DepartmentList {
  private readonly service = inject(DepartmentService);
  private readonly employeeService = inject(EmployeeService);
  private readonly designationService = inject(DesignationService);
  private readonly feedback = inject(FeedbackService);
  private readonly fb = inject(FormBuilder);
  @ViewChild(ConfirmDialog) private confirmDialog!: ConfirmDialog;
  readonly departments = toSignal(this.service.departments$, { initialValue: [] });
  readonly employees = toSignal(this.employeeService.employees$, { initialValue: [] });
  readonly designations = toSignal(this.designationService.designations$, { initialValue: [] });
  readonly search = signal('');
  readonly filterStatus = signal('all');
  readonly showForm = signal(false);
  readonly editId = signal<number | null>(null);
  readonly fieldError = fieldError;
  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, nonBlank, Validators.minLength(2), Validators.maxLength(60),
      (control: AbstractControl) => this.service.isDepartmentNameExists(String(control.value), this.editId() ?? undefined) ? { duplicate: true } : null]],
    description: ['', Validators.maxLength(300)],
    isActive: [true]
  });
  readonly rows = computed(() => {
    const query = this.search().trim().toLowerCase();
    return this.departments().filter(d =>
      d.name.toLowerCase().includes(query) || d.description.toLowerCase().includes(query)
    ).filter(d => this.filterStatus() === 'all' || d.isActive === (this.filterStatus() === 'active'))
      .map(d => ({
        ...d,
        total: this.employees().filter(e => e.departmentId === d.id).length,
        current: this.employees().filter(e => e.departmentId === d.id && e.status !== 'Inactive').length,
        designationCount: this.designations().filter(item => item.departmentId === d.id).length
      })).sort((a, b) => a.name.localeCompare(b.name));
  });
  openForm(department?: Department): void {
    this.feedback.clear();
    this.editId.set(department?.id ?? null);
    this.form.reset({
      name: department?.name ?? '', description: department?.description ?? '',
      isActive: department?.isActive ?? true
    });
    this.showForm.set(true);
  }
  cancelForm(): void { this.showForm.set(false); this.editId.set(null); }
  save(): void {
    this.feedback.clear();
    this.form.markAllAsTouched();
    this.form.controls.name.updateValueAndValidity();
    if (this.form.invalid) return;
    try {
      const id = this.editId();
      const data = this.form.getRawValue();
      if (id === null) this.service.addDepartment(data);
      else this.service.updateDepartment(id, data);
      this.cancelForm();
      this.feedback.success(id === null ? 'Department added.' : 'Department updated.');
    } catch (error) { this.feedback.error(error); }
  }
  deleteDepartment(department: Department): void {
    this.confirmDialog.open('Delete department?', 'Delete "' + department.name +
      '"? Departments with employee or designation references cannot be deleted.',
      () => {
        try {
          this.service.deleteDepartment(department.id);
          if (this.editId() === department.id) this.cancelForm();
          this.feedback.success('Department deleted.');
        } catch (error) { this.feedback.error(error); }
      }, 'Delete');
  }
}
