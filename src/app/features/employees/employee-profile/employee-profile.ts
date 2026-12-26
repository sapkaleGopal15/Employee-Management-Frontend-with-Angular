import { Component, computed, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { EmployeeService } from '../../../core/services/employee.service';
import { DepartmentService } from '../../../core/services/department.service';
import { DesignationService } from '../../../core/services/designation.service';
import { Avatar } from '../../../shared/components/avatar/avatar';
import { StatusBadge } from '../../../shared/components/status-badge/status-badge';
import { Feedback } from '../../../shared/components/feedback/feedback';

@Component({
  selector: 'app-employee-profile',
  standalone: true,
  imports: [RouterLink, DatePipe, Avatar, StatusBadge, Feedback],
  templateUrl: './employee-profile.html',
  styleUrl: './employee-profile.css'
})
export class EmployeeProfile {
  private readonly route = inject(ActivatedRoute);
  private readonly employeeService = inject(EmployeeService);
  private readonly departmentService = inject(DepartmentService);
  private readonly designationService = inject(DesignationService);
  readonly id = toSignal(this.route.paramMap.pipe(map(p => Number(p.get('id')))), { initialValue: 0 });
  readonly employees = toSignal(this.employeeService.employees$, { initialValue: [] });
  readonly departments = toSignal(this.departmentService.departments$, { initialValue: [] });
  readonly designations = toSignal(this.designationService.designations$, { initialValue: [] });
  readonly employee = computed(() => this.employees().find(e => e.id === this.id()));
  readonly department = computed(() => this.departments().find(d => d.id === this.employee()?.departmentId)?.name ?? 'Unknown');
  readonly designation = computed(() => this.designations().find(d => d.id === this.employee()?.designationId)?.title ?? 'Unknown');
}
