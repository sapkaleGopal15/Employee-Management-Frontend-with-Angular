import {
  Component,
  Input,
  Output,
  EventEmitter
} from '@angular/core';

import {
  RouterLink,
  RouterLinkActive
} from '@angular/router';


interface MenuItem {

  label: string;

  icon: string;

  route: string;

}


@Component({
  selector: 'app-sidebar',

  imports: [
    RouterLink,
    RouterLinkActive
  ],

  templateUrl: './sidebar.html',

  styleUrl: './sidebar.css'
})
export class Sidebar {

  @Input() collapsed = false;

  @Input() mobileOpen = false;


  @Output() closeSidebar =
    new EventEmitter<void>();

  @Output() logoutRequested =
    new EventEmitter<void>();


  readonly menuItems: MenuItem[] = [

    {
      label: 'Dashboard',
      icon: 'bi-grid-1x2-fill',
      route: '/dashboard'
    },

    {
      label: 'Employees',
      icon: 'bi-people-fill',
      route: '/employees'
    },

    {
      label: 'Departments',
      icon: 'bi-buildings-fill',
      route: '/departments'
    },

    {
      label: 'Designations',
      icon: 'bi-briefcase-fill',
      route: '/designations'
    }

  ];


  onMenuClick(): void {

    this.closeSidebar.emit();

  }


  onLogout(): void {

    this.logoutRequested.emit();

  }

}