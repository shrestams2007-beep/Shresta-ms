export type UserRole = 'patient' | 'doctor';

export interface Reminder {
  id: string;
  text: string;
  time: string;
  completed: boolean;
}

export interface User {
  id: string;
  email: string;
  role: UserRole;
  onboarded: boolean;
  name?: string;
  age?: number;
  gender?: string;
  bloodGroup?: string;
  address?: string;
  degree?: string;
  sharingEnabled?: boolean;
  reminders?: Reminder[];
}

export interface MedicalRecord {
  id: string;
  patientId: string;
  fileName: string;
  fileURL: string;
  type: 'prescription' | 'report';
  createdAt: string;
}

export interface AuthResponse {
  success: boolean;
  user?: User;
  message?: string;
}
