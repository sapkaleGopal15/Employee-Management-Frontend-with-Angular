import { EmploymentType } from './employment-type.model';
import { EmployeeStatus } from './employee-status.model';

export interface Employee {
  id: number;
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  departmentId: number;
  designationId: number;
  joiningDate: string;
  employmentType: EmploymentType;
  status: EmployeeStatus;
  address?: string;
  profileImage?: string;
  // Optional for compatibility with the original mock and saved employee records.
  createdAt?: string;
}
