export type DoctorStatus =
  | 'Available Now'
  | 'In Consultation'
  | 'On Rounds'
  | 'Off Duty';

export interface Doctor {
  id: string;
  name: string;
  specialization: string;
  hospital: string;
  hospitalAddress?: string;
  phone: string;
  email: string;
  avatarUrl?: string;
  coverUrl?: string;
  consultationHours?: string;
  licenseNumber?: string;
  verified: boolean;
  status: DoctorStatus;
  bio?: string;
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
  licenseNumber?: string;
  bio?: string;
  status?: DoctorStatus;
  tags?: string[];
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
  name: string;
  age?: number;
  gender?: 'Male' | 'Female' | 'Other';
  phone: string;
  contact: string;
  email?: string;
  condition: string;
  status: PatientConditionStatus;
  assignedDoctorId: string | null;
  assignedDoctorName?: string;
  assignedDoctorSpecialization?: string;
  assignedDoctorHospital?: string;
  visitDate?: string; // YYYY-MM-DD
  createdAt: string; // ISO date string
  updatedAt?: string;
  notes?: string;
}

export interface CreatePatientDto {
  name: string;
  age?: number;
  gender?: 'Male' | 'Female' | 'Other';
  phone: string;
  email?: string;
  condition: string;
  status: PatientConditionStatus;
  assignedDoctorId: string | null;
  visitDate?: string;
  notes?: string;
}

export type UpdatePatientDto = Partial<CreatePatientDto>;

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage?: boolean;
  hasPrevPage?: boolean;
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
  visitDate?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
}

export interface MonthlyPatientStat {
  year?: number;
  monthNumber?: number;
  month: string;
  newPatients: number;
  totalPatients?: number;
  activeCases: number;
  discharged: number;
}

export interface PatientsPerDoctorStat {
  doctorId: string;
  doctorName: string;
  shortName: string;
  specialization: string;
  hospital?: string;
  patientCount: number;
}

export interface ClinicalActivityItem {
  type: 'doctor' | 'patient';
  id: string;
  title: string;
  subtitle: string;
  status?: string;
  createdAt: string;
}

export interface RecentActivityData {
  recentDoctors: Doctor[];
  recentPatients: Patient[];
  timeline: ClinicalActivityItem[];
}

export interface DashboardStats {
  totalDoctors: number;
  activeDoctors: number;
  totalPatients: number;
  newPatients: number;
  criticalCases: number;
  dischargedCases?: number;
  averagePatientsPerDoctor?: number;
  recoveryRate: number;
  monthlyStats: MonthlyPatientStat[];
  patientsPerDoctor: PatientsPerDoctorStat[];
  recentDoctors: Doctor[];
  recentPatients: Patient[];
  recentTimeline: ClinicalActivityItem[];
}

export type StaffRole =
  | 'Hospital Manager'
  | 'Medical Coordinator'
  | 'Registration Officer';

export type UserRole = 'admin' | StaffRole;

export type StaffStatus = 'Active' | 'Suspended';

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: StaffStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateStaffDto {
  name: string;
  email: string;
  role: StaffRole;
  password: string;
}

export interface UpdateStaffDto {
  role?: StaffRole;
  status?: StaffStatus;
}

export interface UpdatePasswordDto {
  currentPassword: string;
  newPassword: string;
}

export interface AuthUser {
  id: string;
  name: string;
  role: UserRole | string;
  email: string;
  status?: StaffStatus;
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
