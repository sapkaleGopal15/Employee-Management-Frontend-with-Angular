import { Component, Input } from '@angular/core';
import { EmployeeStatus } from '../../models/employee-status.model';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `<span class="badge rounded-pill px-3 py-2"
    [class.text-bg-success]="status === 'Active'"
    [class.text-bg-secondary]="status === 'Inactive'"
    [class.text-bg-warning]="status === 'OnLeave'">
    {{ status === 'OnLeave' ? 'On Leave' : status }}
  </span>`
})
export class StatusBadge {
  @Input({ required: true }) status!: EmployeeStatus;
}
