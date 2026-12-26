// import { Component, inject } from '@angular/core';

// import { RouterOutlet } from '@angular/router';

// import { AsyncPipe } from '@angular/common';

// import { EmployeeService } from
//   './core/services/employee.service';

// import { DepartmentService } from
//   './core/services/department.service';

// import { DesignationService } from
//   './core/services/designation.service';

// import { Employee } from
//   './shared/models/employee.model';

// @Component({
//   selector: 'app-root',
//   imports: [
//     RouterOutlet,
//     AsyncPipe
//   ],
//   templateUrl: './app.html',
//   styleUrl: './app.css'
// })
// export class App {

//   readonly employeeService =
//     inject(EmployeeService);

//   readonly departmentService =
//     inject(DepartmentService);

//   readonly designationService =
//     inject(DesignationService);

//   readonly employees$ =
//     this.employeeService.employees$;

//   readonly departments$ =
//     this.departmentService.departments$;

//   readonly designations$ =
//     this.designationService.designations$;

//   title = 'Employee Management System';

//   message = '';

//   isError = false;


//   // Total employees

//   get totalEmployees(): number {

//     return this.employeeService
//       .getEmployees()
//       .length;

//   }


//   // Active employees

//   get activeEmployees(): number {

//     return this.employeeService
//       .getEmployeesByStatus('Active')
//       .length;

//   }


//   // Inactive employees

//   get inactiveEmployees(): number {

//     return this.employeeService
//       .getEmployeesByStatus('Inactive')
//       .length;

//   }


//   // On leave employees

//   get onLeaveEmployees(): number {

//     return this.employeeService
//       .getEmployeesByStatus('OnLeave')
//       .length;

//   }


//   // Add test employee

//   addTestEmployee(): void {

//     this.executeAction(() => {

//       const code =
//         this.employeeService.generateEmployeeCode();

//       const department =
//         this.departmentService.getActiveDepartments()
//           .find(item =>
//             this.designationService
//               .getActiveDesignationsByDepartment(item.id)
//               .length > 0
//           );

//       if (!department) {

//         throw new Error(
//           'No department with an active designation found.'
//         );

//       }

//       const designation =
//         this.designationService
//           .getActiveDesignationsByDepartment(
//             department.id
//           )[0];

//       const today = new Date();

//       const joiningDate = [

//         today.getFullYear(),

//         String(today.getMonth() + 1).padStart(2, '0'),

//         String(today.getDate()).padStart(2, '0')

//       ].join('-');

//       const employee: Omit<Employee, 'id'> = {

//         employeeCode: code,

//         firstName: 'Test',

//         lastName: 'Employee',

//         email: `${code.toLowerCase()}@example.com`,

//         departmentId: department.id,

//         designationId: designation.id,

//         joiningDate,

//         employmentType: 'Intern',

//         status: 'Active'

//       };

//       this.employeeService.addEmployee(employee);

//     }, 'Test employee added successfully.');

//   }


//   // Edit employee

//   editTestEmployee(id: number): void {

//     this.executeAction(() => {

//       this.employeeService.updateEmployee(id, {

//         firstName: 'Updated'

//       });

//     }, 'Employee updated successfully.');

//   }


//   // Deactivate employee

//   deactivateEmployee(id: number): void {

//     if (!confirm('Deactivate this employee?')) {

//       return;

//     }

//     this.executeAction(() => {

//       this.employeeService.deactivateEmployee(id);

//     }, 'Employee deactivated successfully.');

//   }


//   // Activate employee

//   activateEmployee(id: number): void {

//     this.executeAction(() => {

//       this.employeeService.activateEmployee(id);

//     }, 'Employee activated successfully.');

//   }


//   // Delete employee

//   deleteEmployee(id: number): void {

//     if (!confirm('Permanently delete this employee?')) {

//       return;

//     }

//     this.executeAction(() => {

//       this.employeeService.deleteEmployee(id);

//     }, 'Employee deleted successfully.');

//   }


//   // Add test department

//   addTestDepartment(): void {

//     this.executeAction(() => {

//       this.departmentService.addDepartment({

//         name: `Test Department ${Date.now()}`,

//         description: 'Created for testing purposes.',

//         isActive: true

//       });

//     }, 'Department added successfully.');

//   }


//   // Delete department

//   deleteDepartment(id: number): void {

//     if (!confirm('Delete this department?')) {

//       return;

//     }

//     this.executeAction(() => {

//       this.departmentService.deleteDepartment(id);

//     }, 'Department deleted successfully.');

//   }


//   // Add test designation

//   addTestDesignation(): void {

//     this.executeAction(() => {

//       const department =
//         this.departmentService.getActiveDepartments()[0];

//       if (!department) {

//         throw new Error('No active department found.');

//       }

//       this.designationService.addDesignation({

//         title: `Test Designation ${Date.now()}`,

//         departmentId: department.id,

//         isActive: true

//       });

//     }, 'Designation added successfully.');

//   }


//   // Delete designation

//   deleteDesignation(id: number): void {

//     if (!confirm('Delete this designation?')) {

//       return;

//     }

//     this.executeAction(() => {

//       this.designationService.deleteDesignation(id);

//     }, 'Designation deleted successfully.');

//   }


//   // Common error handling

//   private executeAction(
//     action: () => void,
//     successMessage: string
//   ): void {

//     try {

//       action();

//       this.message = successMessage;

//       this.isError = false;

//     } catch (error) {

//       this.message =
//         error instanceof Error
//           ? error.message
//           : 'Something went wrong.';

//       this.isError = true;

//     }

//   }


//   // Clear feedback message

//   clearMessage(): void {

//     this.message = '';

//   }

// }











import { Component } from '@angular/core';

import { RouterOutlet } from '@angular/router';


@Component({

  selector: 'app-root',

  imports: [
    RouterOutlet
  ],

  templateUrl: './app.html',

  styleUrl: './app.css'

})
export class App {

}