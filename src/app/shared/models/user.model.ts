export interface User {
  id: number;
  name: string;
  email: string;
  role: 'ADMIN';
  organizationId: string;
  organizationName: string;
}

export interface LoginRequest {
  organizationId: string;
  password: string;
  rememberMe: boolean;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  user?: User;
}

export interface AuthSession {
  user: User;
  organizationId: string;
  loginAt: number;
  expiresAt: number;
}
