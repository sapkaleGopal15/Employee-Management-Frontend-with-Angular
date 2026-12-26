import { Component, computed, inject, signal, ViewChild } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { DepartmentService } from '../../../core/services/department.service';
import { EmployeeService } from '../../../core/services/employee.service';
import { DesignationService } from '../../../core/services/designation.service';
import { FeedbackService } from '../../../core/services/feedback.service';
import { Designation } from '../../../shared/models/designation.model';
import { ConfirmDialog } from '../../../shared/components/confirm-dialog/confirm-dialog';
import { Feedback } from '../../../shared/components/feedback/feedback';
import { fieldError, nonBlank } from '../../../shared/utils/form-validation';

@Component({
  selector: 'app-designation-list',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, Feedback, ConfirmDialog],
  templateUrl: './designation-list.html',
  styleUrl: './designation-list.css'
})
export class DesignationList {
  private readonly service = inject(DesignationService);
  private readonly employeeService = inject(EmployeeService);
  private readonly departmentService = inject(DepartmentService);
  private readonly feedback = inject(FeedbackService);
  private readonly fb = inject(FormBuilder);
  @ViewChild(ConfirmDialog) private confirmDialog!: ConfirmDialog;
  readonly employees = toSignal(this.employeeService.employees$, { initialValue: [] });
  readonly departments = toSignal(this.departmentService.departments$, { initialValue: [] });
  readonly designations = toSignal(this.service.designations$, { initialValue: [] });
  readonly activeDepartments = computed(() => this.departments().filter(d => d.isActive));
  readonly search = signal('');
  readonly departmentFilter = signal(0);
  readonly statusFilter = signal('all');
  readonly showForm = signal(false);
  readonly editId = signal<number | null>(null);
  readonly fieldError = fieldError;

  readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required, nonBlank, Validators.minLength(2), Validators.maxLength(70)]],
    departmentId: [0, Validators.min(1)],
    isActive: [true]
  });
  departmentName(id: number): string {
    return this.departments().find(d => d.id === id)?.name ?? 'Unknown Department';
  }
  readonly rows = computed(() => {
    const query = this.search().trim().toLowerCase();
    return this.designations().filter(d =>
      (d.title.toLowerCase().includes(query) || this.departmentName(d.departmentId).toLowerCase().includes(query)) &&
      (!this.departmentFilter() || d.departmentId === this.departmentFilter()) &&
      (this.statusFilter() === 'all' || d.isActive === (this.statusFilter() === 'active'))
    ).map(d => ({
      ...d, departmentName: this.departmentName(d.departmentId),
      total: this.employees().filter(e => e.designationId === d.id).length
    })).sort((a, b) => a.title.localeCompare(b.title));
  });
  openForm(designation?: Designation): void {
    this.feedback.clear();
    this.editId.set(designation?.id ?? null);
    this.form.reset({
      title: designation?.title ?? '',
      departmentId: designation && this.activeDepartments().some(d => d.id === designation.departmentId) ? designation.departmentId : 0,
      isActive: designation?.isActive ?? true
    });
    this.showForm.set(true);
  }
  cancelForm(): void { this.showForm.set(false); this.editId.set(null); }
  save(): void {
    this.feedback.clear();
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const data = this.form.getRawValue();
    const id = this.editId();
    if (this.service.isDesignationExists(data.title, data.departmentId, id ?? undefined)) {
      this.form.controls.title.setErrors({ duplicate: true });
      return;
    }
    try {
      if (id === null) this.service.addDesignation(data);
      else this.service.updateDesignation(id, data);
      this.cancelForm();
      this.feedback.success(id === null ? 'Designation added.' : 'Designation updated.');
    } catch (error) { this.feedback.error(error); }
  }
  clearDuplicate(): void {
    if (this.form.controls.title.hasError('duplicate')) this.form.controls.title.updateValueAndValidity();
  }
  deleteDesignation(designation: Designation): void {
    this.confirmDialog.open('Delete designation?', 'Delete "' + designation.title +
      '"? A designation assigned to employees cannot be deleted.',
      () => {
        try {
          this.service.deleteDesignation(designation.id);
          if (this.editId() === designation.id) this.cancelForm();
          this.feedback.success('Designation deleted.');
        } catch (error) { this.feedback.error(error); }
      }, 'Delete');
  }
}
