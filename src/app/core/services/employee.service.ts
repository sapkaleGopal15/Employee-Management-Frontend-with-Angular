import { Injectable, inject } from '@angular/core';

import { BehaviorSubject, Observable } from 'rxjs';

import { Employee } from '../../shared/models/employee.model';

import { EmployeeStatus } from
  '../../shared/models/employee-status.model';

import { Department } from
  '../../shared/models/department.model';

import { Designation } from
  '../../shared/models/designation.model';

import { EMPLOYEES } from '../../data/employees.mock';

import { DEPARTMENTS } from '../../data/departments.mock';

import { DESIGNATIONS } from '../../data/designations.mock';

import { StorageService } from './storage.service';

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {

  private readonly storage = inject(StorageService);

  private readonly storageKey = 'employees';

  private readonly employeeSubject =
    new BehaviorSubject<Employee[]>(
      this.storage.initializeData(
        this.storageKey,
        EMPLOYEES
      )
    );

  readonly employees$: Observable<Employee[]> =
    this.employeeSubject.asObservable();


  // Get all employees

  getEmployees(): Employee[] {

    return structuredClone(
      this.employeeSubject.getValue()
    );

  }


  // Get employee by ID

  getEmployeeById(id: number): Employee | undefined {

    return this.getEmployees().find(
      employee => employee.id === id
    );

  }


  // Generate unique ID

  private generateId(): number {

    return this.getEmployees().reduce(
      (maxId, employee) =>
        Math.max(maxId, employee.id),
      0
    ) + 1;

  }


  // Generate employee code

  generateEmployeeCode(): string {

    const employees = this.getEmployees();

    let nextNumber = this.generateId();

    let code: string;

    do {

      code = 'EMP' +
        String(nextNumber).padStart(3, '0');

      nextNumber++;

    } while (
      employees.some(
        employee =>
          employee.employeeCode.toUpperCase() === code
      )
    );

    return code;

  }


  // Check duplicate employee code

  isEmployeeCodeExists(
    employeeCode: string,
    excludeId?: number
  ): boolean {

    return this.getEmployees().some(
      employee =>
        employee.employeeCode.trim().toLowerCase() ===
        employeeCode.trim().toLowerCase() &&
        employee.id !== excludeId
    );

  }


  // Check duplicate email

  isEmailExists(
    email: string,
    excludeId?: number
  ): boolean {

    return this.getEmployees().some(
      employee =>
        employee.email.trim().toLowerCase() ===
        email.trim().toLowerCase() &&
        employee.id !== excludeId
    );

  }


  // Validate employee data

  private validateEmployee(
    employee: Omit<Employee, 'id'>,
    excludeId?: number
  ): void {

    if (!employee.employeeCode.trim()) {

      throw new Error('Employee code is required.');

    }

    if (!employee.firstName.trim()) {

      throw new Error('First name is required.');

    }

    if (!employee.lastName.trim()) {

      throw new Error('Last name is required.');

    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(employee.email.trim())) {

      throw new Error('Enter a valid email address.');

    }

    if (this.isEmployeeCodeExists(
      employee.employeeCode,
      excludeId
    )) {

      throw new Error('Employee code already exists.');

    }

    if (this.isEmailExists(
      employee.email,
      excludeId
    )) {

      throw new Error('Email address already exists.');

    }

    const departments =
      this.storage.initializeData<Department[]>(
        'departments',
        DEPARTMENTS
      );

    const designations =
      this.storage.initializeData<Designation[]>(
        'designations',
        DESIGNATIONS
      );

    const department = departments.find(
      item => item.id === employee.departmentId
    );

    if (!department || !department.isActive) {

      throw new Error('Select a valid active department.');

    }

    const designation = designations.find(
      item => item.id === employee.designationId
    );

    if (
      !designation ||
      !designation.isActive ||
      designation.departmentId !== employee.departmentId
    ) {

      throw new Error(
        'Select a valid designation for the department.'
      );

    }

    if (!employee.joiningDate) {

      throw new Error('Joining date is required.');

    }

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    const joiningDate =
      new Date(employee.joiningDate + 'T00:00:00');

    if (
      Number.isNaN(joiningDate.getTime()) ||
      joiningDate > today
    ) {

      throw new Error('Joining date is invalid.');

    }

    if (employee.dateOfBirth) {

      const dateOfBirth =
        new Date(employee.dateOfBirth + 'T00:00:00');

      if (
        Number.isNaN(dateOfBirth.getTime()) ||
        dateOfBirth > today
      ) {

        throw new Error('Date of birth is invalid.');

      }

    }

    if (
      employee.phone &&
      !/^\d{10}$/.test(employee.phone.trim())
    ) {

      throw new Error(
        'Phone number must contain 10 digits.'
      );

    }

    if (
      !['FullTime', 'PartTime', 'Contract', 'Intern']
        .includes(employee.employmentType)
    ) {

      throw new Error('Invalid employment type.');

    }

    if (
      !['Active', 'Inactive', 'OnLeave']
        .includes(employee.status)
    ) {

      throw new Error('Invalid employee status.');

    }

  }


  // Save data

  private saveEmployees(employees: Employee[]): void {

    this.storage.setItem(
      this.storageKey,
      employees
    );

    this.employeeSubject.next(
      structuredClone(employees)
    );

  }


  // Add employee

  addEmployee(
    employee: Omit<Employee, 'id'>
  ): Employee {

    this.validateEmployee(employee);

    const newEmployee: Employee = {

      ...employee,

      id: this.generateId(),

      employeeCode:
        employee.employeeCode.trim().toUpperCase(),

      firstName: employee.firstName.trim(),

      lastName: employee.lastName.trim(),

      email: employee.email.trim().toLowerCase()

    };

    const employees = [
      ...this.getEmployees(),
      newEmployee
    ];

    this.saveEmployees(employees);

    return structuredClone(newEmployee);

  }


  // Update employee

  updateEmployee(
    id: number,
    updatedData: Partial<Omit<Employee, 'id'>>
  ): Employee {

    const existingEmployee = this.getEmployeeById(id);

    if (!existingEmployee) {

      throw new Error('Employee not found.');

    }

    const updatedEmployee: Employee = {

      ...existingEmployee,

      ...updatedData,

      id

    };

    this.validateEmployee(updatedEmployee, id);

    updatedEmployee.employeeCode =
      updatedEmployee.employeeCode.trim().toUpperCase();

    updatedEmployee.firstName =
      updatedEmployee.firstName.trim();

    updatedEmployee.lastName =
      updatedEmployee.lastName.trim();

    updatedEmployee.email =
      updatedEmployee.email.trim().toLowerCase();

    const employees = this.getEmployees().map(
      employee =>
        employee.id === id
          ? updatedEmployee
          : employee
    );

    this.saveEmployees(employees);

    return structuredClone(updatedEmployee);

  }


  // Update employee status

  updateEmployeeStatus(
    id: number,
    status: EmployeeStatus
  ): void {

    if (
      !['Active', 'Inactive', 'OnLeave'].includes(status)
    ) {

      throw new Error('Invalid employee status.');

    }

    if (!this.getEmployeeById(id)) {

      throw new Error('Employee not found.');

    }

    const employees = this.getEmployees().map(
      employee =>
        employee.id === id
          ? { ...employee, status }
          : employee
    );

    this.saveEmployees(employees);

  }


  // Deactivate employee

  deactivateEmployee(id: number): void {

    this.updateEmployeeStatus(id, 'Inactive');

  }


  // Reactivate employee

  activateEmployee(id: number): void {

    this.updateEmployee(id, {
      status: 'Active'
    });

  }


  // Permanently delete employee

  deleteEmployee(id: number): void {

    if (!this.getEmployeeById(id)) {

      throw new Error('Employee not found.');

    }

    const employees = this.getEmployees().filter(
      employee => employee.id !== id
    );

    this.saveEmployees(employees);

  }


  // Search employees

  searchEmployees(searchText: string): Employee[] {

    const search = searchText.trim().toLowerCase();

    return this.getEmployees().filter(employee => {

      const fullName =
        `${employee.firstName} ${employee.lastName}`
          .toLowerCase();

      return (

        fullName.includes(search) ||

        employee.employeeCode
          .toLowerCase()
          .includes(search) ||

        employee.email
          .toLowerCase()
          .includes(search)

      );

    });

  }


  // Get employees by department

  getEmployeesByDepartment(
    departmentId: number
  ): Employee[] {

    return this.getEmployees().filter(
      employee =>
        employee.departmentId === departmentId
    );

  }


  // Get employees by designation

  getEmployeesByDesignation(
    designationId: number
  ): Employee[] {

    return this.getEmployees().filter(
      employee =>
        employee.designationId === designationId
    );

  }


  // Get employees by status

  getEmployeesByStatus(
    status: EmployeeStatus
  ): Employee[] {

    return this.getEmployees().filter(
      employee => employee.status === status
    );

  }

}