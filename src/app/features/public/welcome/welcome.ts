import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-welcome',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './welcome.html',
  styleUrl: './welcome.css'
})
export class Welcome {
  readonly features = [
    { icon: 'bi-people', title: 'Employee directory', description: 'Create employee records, view profiles and manage employment status.' },
    { icon: 'bi-diagram-3', title: 'Departments', description: 'Organize employees into teams and keep department assignments consistent.' },
    { icon: 'bi-briefcase', title: 'Designations', description: 'Manage job titles and department-specific roles.' },
    { icon: 'bi-bar-chart-line', title: 'Workforce insights', description: 'View employee counts, department distribution and recent joiners.' }
  ];
}
