import { User, UserRole, Patient, Dentist, Schedule, Appointment, AppointmentStatus, ClinicalHistoryEntry } from './types';

// In a real app, passwords would be securely hashed and salted on a server.
// Using plaintext passwords here is for demonstration purposes only.
export const USERS: User[] = [
  { id: 1, email: 'admin@oralb.com', password_plaintext: 'admin123', role: UserRole.Admin },
  { id: 2, email: 'paciente1@ejemplo.com', password_plaintext: 'paciente123', role: UserRole.Patient },
];

export const PATIENTS: Patient[] = [
  { id: 1, userId: 2, name: 'Carlos', lastName: 'Gomez', dni: '12345678', birthDate: '1990-05-15', phone: '600112233', contactEmail: 'carlos.gomez@example.com', address: 'Calle de la Alegría 123, 28012 Madrid' },
  { id: 2, name: 'Ana', lastName: 'Martinez', dni: '87654321', birthDate: '1985-11-20', phone: '611223344', contactEmail: 'ana.martinez@example.com', address: 'Avenida de la Constitución 45, 08003 Barcelona' },
  { id: 3, name: 'Luis', lastName: 'Fernandez', dni: '11223344', birthDate: '2001-01-30', phone: '622334455', contactEmail: 'luis.fernandez@example.com', address: 'Plaza Nueva 6, 41001 Sevilla' },
  { id: 4, name: 'Sofia', lastName: 'Rodriguez', dni: '44556677', birthDate: '1995-07-10', phone: '633445566', contactEmail: 'sofia.rodriguez@example.com', address: 'Calle Colón 22, 46004 Valencia' },
  { id: 5, name: 'Javier', lastName: 'Perez', dni: '99887766', birthDate: '1978-03-25', phone: '644556677', contactEmail: 'javier.perez@example.com', address: 'Gran Vía 50, 48011 Bilbao' },
];

export const DENTISTS: Dentist[] = [
  { id: 1, fullName: 'Dr. Alejandro Sanz', specialty: 'General' },
  { id: 2, fullName: 'Dra. Beatriz Rico', specialty: 'Ortodoncia' },
  { id: 3, fullName: 'Dr. Carlos Vives', specialty: 'Endodoncia' },
];

export const SCHEDULES: Schedule[] = [
  // Dr. Sanz (Mon, Wed, Fri)
  { id: 1, dentistId: 1, dayOfWeek: 1, startTime: '09:00', endTime: '17:00' },
  { id: 2, dentistId: 1, dayOfWeek: 3, startTime: '09:00', endTime: '17:00' },
  { id: 3, dentistId: 1, dayOfWeek: 5, startTime: '09:00', endTime: '13:00' },
  // Dra. Rico (Tue, Thu)
  { id: 4, dentistId: 2, dayOfWeek: 2, startTime: '10:00', endTime: '18:00' },
  { id: 5, dentistId: 2, dayOfWeek: 4, startTime: '10:00', endTime: '18:00' },
  // Dr. Vives (Mon, Tue, Wed, Thu)
  { id: 6, dentistId: 3, dayOfWeek: 1, startTime: '09:00', endTime: '15:00' },
  { id: 7, dentistId: 3, dayOfWeek: 2, startTime: '09:00', endTime: '15:00' },
  { id: 8, dentistId: 3, dayOfWeek: 3, startTime: '12:00', endTime: '19:00' },
  { id: 9, dentistId: 3, dayOfWeek: 4, startTime: '12:00', endTime: '19:00' },
];

// Helper to get today's date in YYYY-MM-DD format
const getTodayString = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
}

export const APPOINTMENTS: Appointment[] = [
  { id: 1, patientId: 1, dentistId: 1, date: getTodayString(), startTime: '10:00', status: AppointmentStatus.Scheduled },
  { id: 2, patientId: 2, dentistId: 1, date: getTodayString(), startTime: '11:30', status: AppointmentStatus.Scheduled },
  { id: 3, patientId: 3, dentistId: 2, date: new Date(new Date().setDate(new Date().getDate() + 1)).toISOString().split('T')[0], startTime: '14:00', status: AppointmentStatus.Scheduled },
  { id: 4, patientId: 4, dentistId: 3, date: getTodayString(), startTime: '09:30', status: AppointmentStatus.Completed },
  { id: 5, patientId: 1, dentistId: 2, date: new Date(new Date().setDate(new Date().getDate() + 1)).toISOString().split('T')[0], startTime: '16:00', status: AppointmentStatus.Scheduled },
  { id: 6, patientId: 5, dentistId: 3, date: getTodayString(), startTime: '12:00', status: AppointmentStatus.Canceled },
];


export const CLINICAL_HISTORY: ClinicalHistoryEntry[] = [
  { id: 1, patientId: 1, date: '2023-10-25', treatment: 'Limpieza Dental', description: 'Profilaxis y pulido general.', dentistId: 1 },
  { id: 2, patientId: 1, date: '2024-03-12', treatment: 'Empaste', description: 'Restauración de composite en molar 26.', dentistId: 1 },
  { id: 3, patientId: 2, date: '2024-01-15', treatment: 'Consulta Ortodoncia', description: 'Revisión y ajuste de brackets.', dentistId: 2 },
  { id: 4, patientId: 3, date: '2024-04-02', treatment: 'Endodoncia', description: 'Tratamiento de conducto en premolar 14.', dentistId: 3 },
  { id: 5, patientId: 1, date: '2024-05-20', treatment: 'Revisión General', description: 'Chequeo rutinario, sin caries detectadas.', dentistId: 1 },
  { id: 6, patientId: 4, date: '2023-12-18', treatment: 'Limpieza Dental', description: 'Profilaxis estándar.', dentistId: 1 },
];