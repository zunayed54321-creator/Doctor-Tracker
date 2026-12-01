import mongoose, { FilterQuery } from 'mongoose';
import { Doctor, DoctorStatus, IDoctor } from '../models/doctor.model';
import { Patient } from '../models/patient.model';
import { PaginationMetadata } from '../types';
import { ApiError } from '../utils/apiError';
import { buildPaginationMeta, parsePagination } from '../utils/pagination';
import { buildDateRangeFilter, escapeRegex } from '../utils/sanitize';

export interface ListDoctorsQuery {
  search?: string;
  specialization?: string;
  hospital?: string;
  dateFrom?: string;
  dateTo?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface CreateDoctorInput {
  name: string;
  specialization: string;
  hospital: string;
  phone: string;
  email: string;
  hospitalAddress?: string;
  consultationHours?: string;
  licenseNumber?: string;
  verified?: boolean;
  status?: DoctorStatus;
  bio?: string;
  tags?: string[];
}

export type UpdateDoctorInput = Partial<CreateDoctorInput>;

export interface DoctorWithPatientCount {
  id: string;
  name: string;
  specialization: string;
  hospital: string;
  hospitalAddress?: string;
  phone: string;
  email: string;
  consultationHours?: string;
  licenseNumber?: string;
  verified: boolean;
  status: DoctorStatus;
  bio?: string;
  tags: string[];
  patientCount: number;
  createdAt: Date;
  updatedAt: Date;
}

async function attachPatientCounts(
  doctors: IDoctor[]
): Promise<DoctorWithPatientCount[]> {
  if (doctors.length === 0) return [];

  const doctorIds = doctors.map((doc) => doc._id);
  const counts = await Patient.aggregate<{ _id: mongoose.Types.ObjectId; count: number }>([
    { $match: { doctorId: { $in: doctorIds } } },
    { $group: { _id: '$doctorId', count: { $sum: 1 } } },
  ]);

  const countMap = new Map<string, number>();
  for (const row of counts) {
    countMap.set(String(row._id), row.count);
  }

  return doctors.map((doc) => {
    const plain = doc.toJSON() as unknown as Omit<DoctorWithPatientCount, 'patientCount'>;
    return {
      ...plain,
      patientCount: countMap.get(String(doc._id)) ?? 0,
    };
  });
}

export async function listDoctors(query: ListDoctorsQuery): Promise<{
  doctors: DoctorWithPatientCount[];
  pagination: PaginationMetadata;
}> {
  const filter: FilterQuery<IDoctor> = {};

  if (query.search) {
    const safeRegex = new RegExp(escapeRegex(query.search), 'i');
    filter.$or = [
      { name: safeRegex },
      { specialization: safeRegex },
      { hospital: safeRegex },
    ];
  }

  if (query.specialization && query.specialization !== 'All') {
    filter.specialization = new RegExp(`^${escapeRegex(query.specialization)}$`, 'i');
  }

  if (query.hospital) {
    filter.hospital = new RegExp(escapeRegex(query.hospital), 'i');
  }

  const dateRange = buildDateRangeFilter(
    query.dateFrom || query.startDate,
    query.dateTo || query.endDate
  );
  if (dateRange) {
    filter.createdAt = dateRange;
  }

  const { page, limit, skip } = parsePagination(query.page, query.limit);

  const [total, doctors] = await Promise.all([
    Doctor.countDocuments(filter),
    Doctor.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
  ]);

  const enrichedDoctors = await attachPatientCounts(doctors);

  return {
    doctors: enrichedDoctors,
    pagination: buildPaginationMeta(total, page, limit),
  };
}

export async function getDoctorById(id: string): Promise<DoctorWithPatientCount> {
  const doctor = await Doctor.findById(id);
  if (!doctor) {
    throw ApiError.notFound('Doctor not found');
  }

  const [enriched] = await attachPatientCounts([doctor]);
  return enriched;
}

export async function createDoctor(
  input: CreateDoctorInput
): Promise<DoctorWithPatientCount> {
  const existing = await Doctor.findOne({ email: input.email.toLowerCase() });
  if (existing) {
    throw ApiError.conflict('A doctor with this email already exists', [
      { field: 'email', message: 'Email is already registered' },
    ]);
  }

  const doctor = await Doctor.create({
    ...input,
    email: input.email.toLowerCase(),
    tags: input.tags ?? [input.specialization],
  });

  const [enriched] = await attachPatientCounts([doctor]);
  return enriched;
}

export async function updateDoctor(
  id: string,
  input: UpdateDoctorInput
): Promise<DoctorWithPatientCount> {
  if (input.email) {
    const existing = await Doctor.findOne({
      email: input.email.toLowerCase(),
      _id: { $ne: id },
    });
    if (existing) {
      throw ApiError.conflict('A doctor with this email already exists', [
        { field: 'email', message: 'Email is already registered' },
      ]);
    }
  }

  const updated = await Doctor.findByIdAndUpdate(
    id,
    {
      $set: {
        ...input,
        ...(input.email ? { email: input.email.toLowerCase() } : {}),
      },
    },
    { new: true, runValidators: true }
  );

  if (!updated) {
    throw ApiError.notFound('Doctor not found');
  }

  const [enriched] = await attachPatientCounts([updated]);
  return enriched;
}

export async function deleteDoctor(id: string): Promise<{ id: string }> {
  const deleted = await Doctor.findByIdAndDelete(id);
  if (!deleted) {
    throw ApiError.notFound('Doctor not found');
  }

  // Unassign any patients previously linked to this deleted doctor
  await Patient.updateMany(
    { doctorId: deleted._id },
    { $set: { doctorId: null } }
  );

  return { id: deleted.id };
}
