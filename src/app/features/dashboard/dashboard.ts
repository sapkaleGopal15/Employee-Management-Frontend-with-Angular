import { Component, computed, inject, ViewChild } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { AuthService } from '../../core/services/auth.service';
import { EmployeeService } from '../../core/services/employee.service';
import { DepartmentService } from '../../core/services/department.service';
import { DesignationService } from '../../core/services/designation.service';
import { StorageService } from '../../core/services/storage.service';
import { FeedbackService } from '../../core/services/feedback.service';
import { ConfirmDialog } from '../../shared/components/confirm-dialog/confirm-dialog';
import { Feedback } from '../../shared/components/feedback/feedback';
import { Avatar } from '../../shared/components/avatar/avatar';
import { StatusBadge } from '../../shared/components/status-badge/status-badge';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [DatePipe, DecimalPipe, RouterLink, ConfirmDialog, Feedback, Avatar, StatusBadge],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard {
  private readonly auth = inject(AuthService);
  private readonly employeeService = inject(EmployeeService);
  private readonly departmentService = inject(DepartmentService);
  private readonly designationService = inject(DesignationService);
  private readonly storage = inject(StorageService);
  private readonly feedback = inject(FeedbackService);
  @ViewChild(ConfirmDialog) private confirmDialog!: ConfirmDialog;
  readonly user = toSignal(this.auth.currentUser$, { initialValue: null });
  readonly employees = toSignal(this.employeeService.employees$, { initialValue: [] });
  readonly legacyWorkspace = computed(() => this.user()?.organizationId === 'ORG001');
  readonly departments = toSignal(this.departmentService.departments$, { initialValue: [] });
  readonly designations = toSignal(this.designationService.designations$, { initialValue: [] });
  readonly stats = computed(() => ({
    total: this.employees().length,
    active: this.employees().filter(e => e.status === 'Active').length,
    inactive: this.employees().filter(e => e.status === 'Inactive').length,
    onLeave: this.employees().filter(e => e.status === 'OnLeave').length
  }));
  readonly departmentCounts = computed(() => this.departments().map(d => ({
    id: d.id, name: d.name, count: this.employees().filter(e => e.departmentId === d.id).length
  })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)));
  readonly maxDepartmentCount = computed(() => Math.max(1, ...this.departmentCounts().map(d => d.count)));
  readonly statusCounts = computed(() => [
    { label: 'Active', count: this.stats().active, color: '#16a34a' },
    { label: 'Inactive', count: this.stats().inactive, color: '#64748b' },
    { label: 'On Leave', count: this.stats().onLeave, color: '#d97706' }
  ]);
  readonly recentlyAdded = computed(() => [...this.employees()].sort((a, b) =>
    (b.createdAt ?? '').localeCompare(a.createdAt ?? '') || b.id - a.id).slice(0, 5));
  readonly recentJoiners = computed(() => [...this.employees()].sort((a, b) =>
    b.joiningDate.localeCompare(a.joiningDate) || b.id - a.id).slice(0, 5));

  percentage(count: number, total: number): number { return total ? count / total * 100 : 0; }
  departmentName(id: number): string {
    return this.departments().find(d => d.id === id)?.name ?? 'Unknown';
  }
  designationName(id: number): string {
    return this.designations().find(d => d.id === id)?.title ?? 'Unknown';
  }
  resetSampleData(): void {
    this.confirmDialog.open(
      this.legacyWorkspace() ? 'Restore sample data?' : 'Clear workspace records?',
      this.legacyWorkspace()
        ? 'This will permanently remove changes in the demo organization and restore its original sample data.'
        : 'This will permanently delete employee, department and designation records for this organization only. Other organizations and your login will remain unchanged.',
      () => {
        try {
          this.storage.removeItem('employees');
          this.storage.removeItem('departments');
          this.storage.removeItem('designations');
          location.reload();
        } catch (error) { this.feedback.error(error); }
      }, this.legacyWorkspace() ? 'Reset Data' : 'Clear Records');
  }
}
