import { Injectable, inject } from '@angular/core';

import { BehaviorSubject, Observable } from 'rxjs';

import { Department } from
  '../../shared/models/department.model';

import { Designation } from
  '../../shared/models/designation.model';

import { DEPARTMENTS } from '../../data/departments.mock';

import { DESIGNATIONS } from '../../data/designations.mock';

import { StorageService } from './storage.service';

import { EmployeeService } from './employee.service';

@Injectable({
  providedIn: 'root'
})
export class DepartmentService {

  private readonly storage = inject(StorageService);

  private readonly employeeService =
    inject(EmployeeService);

  private readonly storageKey = 'departments';

  private readonly departmentSubject =
    new BehaviorSubject<Department[]>(
      this.storage.initializeData(
        this.storageKey,
        DEPARTMENTS
      )
    );

  readonly departments$: Observable<Department[]> =
    this.departmentSubject.asObservable();


  // Get all departments

  getDepartments(): Department[] {

    return structuredClone(
      this.departmentSubject.getValue()
    );

  }


  // Get active departments

  getActiveDepartments(): Department[] {

    return this.getDepartments().filter(
      department => department.isActive
    );

  }


  // Get department by ID

  getDepartmentById(
    id: number
  ): Department | undefined {

    return this.getDepartments().find(
      department => department.id === id
    );

  }


  // Get department name

  getDepartmentName(id: number): string {

    return this.getDepartmentById(id)?.name
      ?? 'Unknown Department';

  }


  // Generate unique department ID

  private generateId(): number {

    return this.getDepartments().reduce(
      (maxId, department) =>
        Math.max(maxId, department.id),
      0
    ) + 1;

  }


  // Check duplicate department name

  isDepartmentNameExists(
    name: string,
    excludeId?: number
  ): boolean {

    return this.getDepartments().some(
      department =>
        department.name.trim().toLowerCase() ===
        name.trim().toLowerCase() &&
        department.id !== excludeId
    );

  }


  // Validate department

  private validateDepartment(
    department: Omit<Department, 'id'>,
    excludeId?: number
  ): void {

    if (!department.name.trim()) {

      throw new Error('Department name is required.');

    }

    if (this.isDepartmentNameExists(
      department.name,
      excludeId
    )) {

      throw new Error('Department already exists.');

    }

  }


  // Save departments

  private saveDepartments(
    departments: Department[]
  ): void {

    this.storage.setItem(
      this.storageKey,
      departments
    );

    this.departmentSubject.next(
      structuredClone(departments)
    );

  }


  // Add department

  addDepartment(
    department: Omit<Department, 'id'>
  ): Department {

    this.validateDepartment(department);

    const newDepartment: Department = {

      ...department,

      id: this.generateId(),

      name: department.name.trim(),

      description: department.description.trim()

    };

    this.saveDepartments([
      ...this.getDepartments(),
      newDepartment
    ]);

    return structuredClone(newDepartment);

  }


  // Update department

  updateDepartment(
    id: number,
    updatedData: Partial<Omit<Department, 'id'>>
  ): Department {

    const existingDepartment =
      this.getDepartmentById(id);

    if (!existingDepartment) {

      throw new Error('Department not found.');

    }

    const updatedDepartment: Department = {

      ...existingDepartment,

      ...updatedData,

      id

    };

    this.validateDepartment(updatedDepartment, id);

    if (
      !updatedDepartment.isActive &&
      this.getActiveEmployeeCount(id) > 0
    ) {

      throw new Error(
        'Reassign or deactivate current employees first.'
      );

    }

    updatedDepartment.name =
      updatedDepartment.name.trim();

    updatedDepartment.description =
      updatedDepartment.description.trim();

    const departments = this.getDepartments().map(
      department =>
        department.id === id
          ? updatedDepartment
          : department
    );

    this.saveDepartments(departments);

    return structuredClone(updatedDepartment);

  }


  // Count all assigned employees

  getEmployeeCount(departmentId: number): number {

    return this.employeeService
      .getEmployeesByDepartment(departmentId)
      .length;

  }


  // Count current employees, including On Leave

  getActiveEmployeeCount(
    departmentId: number
  ): number {

    return this.employeeService
      .getEmployeesByDepartment(departmentId)
      .filter(employee => employee.status !== 'Inactive')
      .length;

  }


  // Count designations in department

  getDesignationCount(
    departmentId: number
  ): number {

    const designations =
      this.storage.initializeData<Designation[]>(
        'designations',
        DESIGNATIONS
      );

    return designations.filter(
      designation =>
        designation.departmentId === departmentId
    ).length;

  }


  // Delete department

  deleteDepartment(id: number): void {

    if (!this.getDepartmentById(id)) {

      throw new Error('Department not found.');

    }

    if (this.getEmployeeCount(id) > 0) {

      throw new Error(
        'Cannot delete department. Employees are assigned to it.'
      );

    }

    if (this.getDesignationCount(id) > 0) {

      throw new Error(
        'Cannot delete department. Remove or reassign its designations first.'
      );

    }

    const departments = this.getDepartments().filter(
      department => department.id !== id
    );

    this.saveDepartments(departments);

  }


  // Change department status

  updateDepartmentStatus(
    id: number,
    isActive: boolean
  ): void {

    this.updateDepartment(id, {
      isActive
    });

  }


  // Search departments

  searchDepartments(
    searchText: string
  ): Department[] {

    const search = searchText.trim().toLowerCase();

    return this.getDepartments().filter(
      department =>
        department.name.toLowerCase().includes(search) ||
        department.description.toLowerCase().includes(search)
    );

  }

}