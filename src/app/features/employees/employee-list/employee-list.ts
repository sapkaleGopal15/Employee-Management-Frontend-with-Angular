import { Component, computed, inject, signal, ViewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { EmployeeService } from '../../../core/services/employee.service';
import { DepartmentService } from '../../../core/services/department.service';
import { DesignationService } from '../../../core/services/designation.service';
import { FeedbackService } from '../../../core/services/feedback.service';
import { Employee } from '../../../shared/models/employee.model';
import { EmployeeStatus } from '../../../shared/models/employee-status.model';
import { Feedback } from '../../../shared/components/feedback/feedback';
import { ConfirmDialog } from '../../../shared/components/confirm-dialog/confirm-dialog';
import { StatusBadge } from '../../../shared/components/status-badge/status-badge';
import { Avatar } from '../../../shared/components/avatar/avatar';

type SortKey = 'name' | 'employeeCode' | 'department' | 'joiningDate';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [FormsModule, RouterLink, DatePipe, Feedback, ConfirmDialog, StatusBadge, Avatar],
  templateUrl: './employee-list.html',
  styleUrl: './employee-list.css'
})
export class EmployeeList {
  private readonly employeeService = inject(EmployeeService);
  private readonly departmentService = inject(DepartmentService);
  private readonly designationService = inject(DesignationService);
  private readonly feedback = inject(FeedbackService);
  @ViewChild(ConfirmDialog) private confirmDialog!: ConfirmDialog;

  readonly employees = toSignal(this.employeeService.employees$, { initialValue: [] });
  readonly departments = toSignal(this.departmentService.departments$, { initialValue: [] });
  readonly designations = toSignal(this.designationService.designations$, { initialValue: [] });

  readonly search = signal('');
  readonly departmentId = signal(0);
  readonly designationId = signal(0);
  readonly status = signal<EmployeeStatus | ''>('');
  readonly sortKey = signal<SortKey>('name');
  readonly sortDirection = signal<'asc' | 'desc'>('asc');
  readonly pageSize = signal(10);
  readonly page = signal(1);

  readonly departmentOptions = computed(() => this.designations().filter(
    d => !this.departmentId() || d.departmentId === this.departmentId()
  ));
  readonly stats = computed(() => ({
    total: this.employees().length,
    active: this.employees().filter(e => e.status === 'Active').length,
    inactive: this.employees().filter(e => e.status === 'Inactive').length,
    onLeave: this.employees().filter(e => e.status === 'OnLeave').length
  }));

  departmentName(id: number): string {
    return this.departments().find(d => d.id === id)?.name ?? 'Unknown department';
  }
  designationName(id: number): string {
    return this.designations().find(d => d.id === id)?.title ?? 'Unknown designation';
  }
  fullName(employee: Employee): string {
    return employee.firstName + ' ' + employee.lastName;
  }

  readonly filtered = computed(() => {
    const query = this.search().trim().toLowerCase();
    const result = this.employees().filter(e =>
      (!query || [this.fullName(e), e.employeeCode, e.email].some(v => v.toLowerCase().includes(query))) &&
      (!this.departmentId() || e.departmentId === this.departmentId()) &&
      (!this.designationId() || e.designationId === this.designationId()) &&
      (!this.status() || e.status === this.status())
    );
    const value = (e: Employee): string => {
      switch (this.sortKey()) {
        case 'name': return this.fullName(e);
        case 'department': return this.departmentName(e.departmentId);
        case 'employeeCode': return e.employeeCode;
        case 'joiningDate': return e.joiningDate;
      }
    };
    return result.sort((a, b) => {
      const order = value(a).localeCompare(value(b), undefined, { numeric: true, sensitivity: 'base' });
      return (this.sortDirection() === 'asc' ? order : -order) || a.id - b.id;
    });
  });

  readonly pageCount = computed(() => Math.max(1, Math.ceil(this.filtered().length / this.pageSize())));
  readonly currentPage = computed(() => Math.min(Math.max(1, this.page()), this.pageCount()));
  readonly pageRecords = computed(() => this.filtered().slice(
    (this.currentPage() - 1) * this.pageSize(), this.currentPage() * this.pageSize()
  ));
  readonly firstRecord = computed(() => this.filtered().length ? (this.currentPage() - 1) * this.pageSize() + 1 : 0);
  readonly lastRecord = computed(() => Math.min(this.currentPage() * this.pageSize(), this.filtered().length));
  readonly pageNumbers = computed(() => {
    const start = Math.max(1, Math.min(this.currentPage() - 2, this.pageCount() - 4));
    return Array.from({ length: Math.min(5, this.pageCount()) }, (_, i) => start + i);
  });

  changeDepartment(id: number): void {
    this.departmentId.set(id);
    this.designationId.set(0);
    this.page.set(1);
  }
  resetFilters(): void {
    this.search.set(''); this.departmentId.set(0); this.designationId.set(0);
    this.status.set(''); this.sortKey.set('name'); this.sortDirection.set('asc');
    this.pageSize.set(10); this.page.set(1);
  }

  changeStatus(employee: Employee): void {
    const activate = employee.status === 'Inactive';
    this.confirmDialog.open(activate ? 'Activate employee?' : 'Deactivate employee?',
      activate ? 'Restore ' + this.fullName(employee) + ' to Active status?'
        : 'Mark ' + this.fullName(employee) + ' as Inactive? Their record will be retained.',
      () => {
        try {
          if (activate) this.employeeService.activateEmployee(employee.id);
          else this.employeeService.deactivateEmployee(employee.id);
          this.feedback.success(activate ? 'Employee activated.' : 'Employee deactivated.');
        } catch (error) { this.feedback.error(error); }
      }, activate ? 'Activate' : 'Deactivate');
  }

  deleteEmployee(employee: Employee): void {
    this.confirmDialog.open('Permanently delete employee?',
      'Remove ' + this.fullName(employee) + ' (' + employee.employeeCode + ')? This cannot be undone.',
      () => {
        try {
          this.employeeService.deleteEmployee(employee.id);
          this.page.set(this.currentPage());
          this.feedback.success('Employee deleted.');
        } catch (error) { this.feedback.error(error); }
      }, 'Delete');
  }
}
