export enum UserRole {
  Admin = 'Personal Administrativo',
  Patient = 'Paciente',
}

export enum AppointmentStatus {
  Scheduled = 'Programada',
  Completed = 'Atendida',
  Canceled = 'Cancelada',
}

export interface User {
  id: number;
  email: string;
  password_plaintext: string; // Demo only. In a real app, never store/use plaintext passwords.
  role: UserRole;
}

export interface Patient {
  id: number;
  userId?: number;
  name: string;
  lastName: string;
  dni: string;
  birthDate: string; // YYYY-MM-DD
  phone: string;
  contactEmail: string;
  address: string;
}

export interface Dentist {
  id: number;
  fullName: string;
  specialty: string;
}

export interface Schedule {
  id: number;
  dentistId: number;
  dayOfWeek: number; // 1=Monday, 7=Sunday
  startTime: string; // HH:MM
  endTime: string; // HH:MM
}

export interface Appointment {
  id: number;
  patientId: number;
  dentistId: number;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  status: AppointmentStatus;
}

export interface ClinicalHistoryEntry {
  id: number;
  patientId: number;
  date: string; // YYYY-MM-DD
  treatment: string;
  description: string;
  dentistId: number;
}