import { Routes } from '@angular/router';
import { authGuard, authChildGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';

export const routes: Routes = [
  // Public navigation: its own navbar, footer and router outlet.
  {
    path: '',
    loadComponent: () => import('./layout/public-layout/public-layout').then(m => m.PublicLayout),
    children: [
      {
        path: '', pathMatch: 'full', canActivate: [guestGuard],
        loadComponent: () => import('./features/public/welcome/welcome').then(m => m.Welcome),
        title: 'Welcome | EMS'
      },
      {
        path: 'register', canActivate: [guestGuard],
        loadComponent: () => import('./features/public/register/register').then(m => m.Register),
        title: 'Register Organization | EMS'
      },
      {
        path: 'login', canActivate: [guestGuard],
        loadComponent: () => import('./features/auth/login/login').then(m => m.Login),
        title: 'Organization Login | EMS'
      }
    ]
  },
  // Existing admin navigation and all existing business features.
  {
    path: '',
    canActivate: [authGuard],
    canActivateChild: [authChildGuard],
    loadComponent: () => import('./layout/admin-layout/admin-layout').then(m => m.AdminLayout),
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard').then(m => m.Dashboard),
        title: 'Dashboard | EMS', data: { pageTitle: 'Dashboard', breadcrumb: 'Dashboard' }
      },
      {
        path: 'employees/add',
        loadComponent: () => import('./features/employees/employee-form/employee-form').then(m => m.EmployeeForm),
        title: 'Add Employee | EMS', data: { pageTitle: 'Add Employee', breadcrumb: 'Employees / Add' }
      },
      {
        path: 'employees/edit/:id',
        loadComponent: () => import('./features/employees/employee-form/employee-form').then(m => m.EmployeeForm),
        title: 'Edit Employee | EMS', data: { pageTitle: 'Edit Employee', breadcrumb: 'Employees / Edit' }
      },
      {
        path: 'employees/view/:id',
        loadComponent: () => import('./features/employees/employee-profile/employee-profile').then(m => m.EmployeeProfile),
        title: 'Employee Profile | EMS', data: { pageTitle: 'Employee Profile', breadcrumb: 'Employees / Profile' }
      },
      {
        path: 'employees',
        loadComponent: () => import('./features/employees/employee-list/employee-list').then(m => m.EmployeeList),
        title: 'Employees | EMS', data: { pageTitle: 'Employees', breadcrumb: 'Employees' }
      },
      {
        path: 'departments',
        loadComponent: () => import('./features/departments/department-list/department-list').then(m => m.DepartmentList),
        title: 'Departments | EMS', data: { pageTitle: 'Departments', breadcrumb: 'Departments' }
      },
      {
        path: 'designations',
        loadComponent: () => import('./features/designations/designation-list/designation-list').then(m => m.DesignationList),
        title: 'Designations | EMS', data: { pageTitle: 'Designations', breadcrumb: 'Designations' }
      }
    ]
  },
  { path: '**', redirectTo: '' }
];
