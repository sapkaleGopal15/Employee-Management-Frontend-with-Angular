import { Injectable, inject } from '@angular/core';

import { BehaviorSubject, Observable } from 'rxjs';

import { Designation } from
  '../../shared/models/designation.model';

import { DESIGNATIONS } from
  '../../data/designations.mock';

import { StorageService } from './storage.service';

import { EmployeeService } from './employee.service';

import { DepartmentService } from './department.service';

@Injectable({
  providedIn: 'root'
})
export class DesignationService {

  private readonly storage = inject(StorageService);

  private readonly employeeService =
    inject(EmployeeService);

  private readonly departmentService =
    inject(DepartmentService);

  private readonly storageKey = 'designations';

  private readonly designationSubject =
    new BehaviorSubject<Designation[]>(
      this.storage.initializeData(
        this.storageKey,
        DESIGNATIONS
      )
    );

  readonly designations$: Observable<Designation[]> =
    this.designationSubject.asObservable();


  // Get all designations

  getDesignations(): Designation[] {

    return structuredClone(
      this.designationSubject.getValue()
    );

  }


  // Get active designations

  getActiveDesignations(): Designation[] {

    return this.getDesignations().filter(
      designation =>

        designation.isActive &&

        this.departmentService
          .getDepartmentById(designation.departmentId)
          ?.isActive === true

    );

  }


  // Get designation by ID

  getDesignationById(
    id: number
  ): Designation | undefined {

    return this.getDesignations().find(
      designation => designation.id === id
    );

  }


  // Get designation title

  getDesignationName(id: number): string {

    return this.getDesignationById(id)?.title
      ?? 'Unknown Designation';

  }


  // Get designations by department

  getDesignationsByDepartment(
    departmentId: number
  ): Designation[] {

    return this.getDesignations().filter(
      designation =>
        designation.departmentId === departmentId
    );

  }


  // Get active designations by department

  getActiveDesignationsByDepartment(
    departmentId: number
  ): Designation[] {

    return this.getActiveDesignations().filter(
      designation =>
        designation.departmentId === departmentId
    );

  }


  // Generate unique designation ID

  private generateId(): number {

    return this.getDesignations().reduce(
      (maxId, designation) =>
        Math.max(maxId, designation.id),
      0
    ) + 1;

  }


  // Check duplicate designation in department

  isDesignationExists(
    title: string,
    departmentId: number,
    excludeId?: number
  ): boolean {

    return this.getDesignations().some(
      designation =>

        designation.title.trim().toLowerCase() ===
        title.trim().toLowerCase() &&

        designation.departmentId === departmentId &&

        designation.id !== excludeId

    );

  }


  // Validate designation

  private validateDesignation(
    designation: Omit<Designation, 'id'>,
    excludeId?: number
  ): void {

    if (!designation.title.trim()) {

      throw new Error('Designation title is required.');

    }

    const department =
      this.departmentService.getDepartmentById(
        designation.departmentId
      );

    if (!department || !department.isActive) {

      throw new Error('Select a valid active department.');

    }

    if (this.isDesignationExists(
      designation.title,
      designation.departmentId,
      excludeId
    )) {

      throw new Error(
        'Designation already exists in this department.'
      );

    }

  }


  // Save designations

  private saveDesignations(
    designations: Designation[]
  ): void {

    this.storage.setItem(
      this.storageKey,
      designations
    );

    this.designationSubject.next(
      structuredClone(designations)
    );

  }


  // Add designation

  addDesignation(
    designation: Omit<Designation, 'id'>
  ): Designation {

    this.validateDesignation(designation);

    const newDesignation: Designation = {

      ...designation,

      id: this.generateId(),

      title: designation.title.trim()

    };

    this.saveDesignations([
      ...this.getDesignations(),
      newDesignation
    ]);

    return structuredClone(newDesignation);

  }


  // Update designation

  updateDesignation(
    id: number,
    updatedData: Partial<Omit<Designation, 'id'>>
  ): Designation {

    const existingDesignation =
      this.getDesignationById(id);

    if (!existingDesignation) {

      throw new Error('Designation not found.');

    }

    const updatedDesignation: Designation = {

      ...existingDesignation,

      ...updatedData,

      id

    };

    this.validateDesignation(updatedDesignation, id);

    if (
      existingDesignation.departmentId !==
      updatedDesignation.departmentId &&
      this.getEmployeeCount(id) > 0
    ) {

      throw new Error(
        'Cannot change department while employees are assigned.'
      );

    }

    if (
      !updatedDesignation.isActive &&
      this.getActiveEmployeeCount(id) > 0
    ) {

      throw new Error(
        'Reassign or deactivate current employees first.'
      );

    }

    updatedDesignation.title =
      updatedDesignation.title.trim();

    const designations = this.getDesignations().map(
      designation =>
        designation.id === id
          ? updatedDesignation
          : designation
    );

    this.saveDesignations(designations);

    return structuredClone(updatedDesignation);

  }


  // Get assigned employee count

  getEmployeeCount(designationId: number): number {

    return this.employeeService
      .getEmployeesByDesignation(designationId)
      .length;

  }


  // Get current employee count

  getActiveEmployeeCount(
    designationId: number
  ): number {

    return this.employeeService
      .getEmployeesByDesignation(designationId)
      .filter(employee => employee.status !== 'Inactive')
      .length;

  }


  // Delete designation

  deleteDesignation(id: number): void {

    if (!this.getDesignationById(id)) {

      throw new Error('Designation not found.');

    }

    if (this.getEmployeeCount(id) > 0) {

      throw new Error(
        'Cannot delete designation. Employees are assigned to it.'
      );

    }

    const designations = this.getDesignations().filter(
      designation => designation.id !== id
    );

    this.saveDesignations(designations);

  }


  // Update designation status

  updateDesignationStatus(
    id: number,
    isActive: boolean
  ): void {

    this.updateDesignation(id, {
      isActive
    });

  }


  // Search designations

  searchDesignations(
    searchText: string
  ): Designation[] {

    const search = searchText.trim().toLowerCase();

    return this.getDesignations().filter(
      designation =>
        designation.title.toLowerCase().includes(search) ||

        this.departmentService
          .getDepartmentName(designation.departmentId)
          .toLowerCase()
          .includes(search)
    );

  }

}