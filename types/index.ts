export type DoctorStatus = 'Available Now' | 'In Consultation' | 'On Rounds' | 'Off Duty';

export interface Doctor {
  id: string;
  name: string;
  specialization: string;
  hospital: string;
  hospitalAddress: string;
  phone: string;
  email: string;
  avatarUrl?: string;
  coverUrl?: string;
  consultationHours: string;
  licenseNumber: string;
  verified: boolean;
  status: DoctorStatus;
  bio: string;
  tags: string[];
  patientCount: number;
  createdAt: string; // ISO date string
  updatedAt: string;
}

export interface CreateDoctorDto {
  name: string;
  specialization: string;
  hospital: string;
  phone: string;
  email: string;
  hospitalAddress?: string;
  consultationHours?: string;
  bio?: string;
  status?: DoctorStatus;
}

export type UpdateDoctorDto = Partial<CreateDoctorDto>;

export type PatientConditionStatus =
  | 'Stable'
  | 'Under Observation'
  | 'Recovering'
  | 'Critical'
  | 'Discharged';

export interface Patient {
  id: string;
  medicalRecordNumber: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  phone: string;
  email: string;
  condition: string;
  status: PatientConditionStatus;
  assignedDoctorId: string | null;
  assignedDoctorName?: string;
  assignedDoctorSpecialization?: string;
  visitDate: string; // YYYY-MM-DD
  createdAt: string; // ISO date string
  notes?: string;
}

export interface CreatePatientDto {
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  phone: string;
  email: string;
  condition: string;
  status: PatientConditionStatus;
  assignedDoctorId: string | null;
  visitDate: string;
  notes?: string;
}

export type UpdatePatientDto = Partial<CreatePatientDto>;

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface DoctorQueryParams {
  search?: string;
  specialization?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
}

export interface PatientQueryParams {
  search?: string;
  condition?: string;
  status?: PatientConditionStatus | 'All';
  doctorId?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
}

export interface MonthlyPatientStat {
  month: string;
  newPatients: number;
  activeCases: number;
  discharged: number;
}

export interface PatientsPerDoctorStat {
  doctorId: string;
  doctorName: string;
  shortName: string;
  specialization: string;
  patientCount: number;
}

export interface ScheduleSlot {
  id: string;
  dayKey: string; // YYYY-MM-DD
  time: string;
  title: string;
  subtitle: string;
  doctorId: string;
  doctorName: string;
  doctorAvatar?: string;
  patientCount: number;
  completed: boolean;
  featured?: boolean;
}

export interface DashboardStats {
  totalDoctors: number;
  activeDoctors: number;
  totalPatients: number;
  newPatients: number;
  criticalCases: number;
  recoveryRate: number;
  monthlyStats: MonthlyPatientStat[];
  patientsPerDoctor: PatientsPerDoctorStat[];
  recentDoctors: Doctor[];
  recentPatients: Patient[];
  scheduleByDay: Record<string, ScheduleSlot[]>;
}

export interface AuthUser {
  id: string;
  name: string;
  role: string;
  email: string;
  avatarUrl?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  href?: string;
}
