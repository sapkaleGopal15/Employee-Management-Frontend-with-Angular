export interface Organization {
  id: string;
  name: string;
  email: string;
  phone: string;
  industry: string;
  size: string;
  address: string;
  administratorName: string;
  administratorEmail: string;
  createdAt: string;
}

export interface OrganizationRegistration {
  name: string;
  email: string;
  phone: string;
  industry: string;
  size: string;
  address: string;
  administratorName: string;
  administratorEmail: string;
  password: string;
  confirmPassword: string;
}
