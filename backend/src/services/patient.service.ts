import mongoose, { FilterQuery } from 'mongoose';
import { Doctor } from '../models/doctor.model';
import { IPatient, Patient, PatientConditionStatus } from '../models/patient.model';
import { PaginationMetadata } from '../types';
import { ApiError } from '../utils/apiError';
import { buildPaginationMeta, parsePagination } from '../utils/pagination';
import { buildDateRangeFilter, escapeRegex } from '../utils/sanitize';

export interface ListPatientsQuery {
  search?: string;
  doctorId?: string;
  condition?: string;
  status?: PatientConditionStatus;
  dateFrom?: string;
  dateTo?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface CreatePatientInput {
  name: string;
  doctorId?: string;
  assignedDoctorId?: string;
  condition: string;
  contact?: string;
  phone?: string;
  email?: string;
  status?: PatientConditionStatus;
  age?: number;
  gender?: 'Male' | 'Female' | 'Other';
  visitDate?: string;
  notes?: string;
}

export interface UpdatePatientInput {
  name?: string;
  doctorId?: string | null;
  assignedDoctorId?: string | null;
  condition?: string;
  contact?: string;
  phone?: string;
  email?: string;
  status?: PatientConditionStatus;
  age?: number;
  gender?: 'Male' | 'Female' | 'Other';
  visitDate?: string;
  notes?: string;
}

interface PopulatedDoctor {
  _id: mongoose.Types.ObjectId;
  id?: string;
  name: string;
  specialization: string;
  hospital: string;
  email: string;
  phone: string;
}

export interface PatientResponseDto {
  id: string;
  name: string;
  doctorId: string | null;
  doctor: {
    id: string;
    name: string;
    specialization: string;
    hospital: string;
    email: string;
    phone: string;
  } | null;
  condition: string;
  contact: string;
  status: PatientConditionStatus;
  age?: number;
  gender?: 'Male' | 'Female' | 'Other';
  email?: string;
  visitDate?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

function formatPatient(patient: IPatient): PatientResponseDto {
  const populated = patient.doctorId as unknown as PopulatedDoctor | mongoose.Types.ObjectId | null;
  let doctorSummary: PatientResponseDto['doctor'] = null;
  let doctorIdStr: string | null = null;

  if (populated && typeof populated === 'object' && 'name' in populated) {
    doctorIdStr = String(populated._id);
    doctorSummary = {
      id: String(populated._id),
      name: populated.name,
      specialization: populated.specialization,
      hospital: populated.hospital,
      email: populated.email,
      phone: populated.phone,
    };
  } else if (populated) {
    doctorIdStr = String(populated);
  }

  return {
    id: patient.id,
    name: patient.name,
    doctorId: doctorIdStr,
    doctor: doctorSummary,
    condition: patient.condition,
    contact: patient.contact,
    status: patient.status,
    ...(patient.age !== undefined ? { age: patient.age } : {}),
    ...(patient.gender ? { gender: patient.gender } : {}),
    ...(patient.email ? { email: patient.email } : {}),
    ...(patient.visitDate ? { visitDate: patient.visitDate } : {}),
    ...(patient.notes ? { notes: patient.notes } : {}),
    createdAt: patient.createdAt,
    updatedAt: patient.updatedAt,
  };
}

async function verifyDoctorExists(doctorId: string): Promise<mongoose.Types.ObjectId> {
  if (!mongoose.Types.ObjectId.isValid(doctorId)) {
    throw ApiError.badRequest('Invalid doctorId format', [
      { field: 'doctorId', message: 'Invalid MongoDB ObjectId format' },
    ]);
  }

  const doctorExists = await Doctor.exists({ _id: doctorId });
  if (!doctorExists) {
    throw ApiError.notFound('Assigned doctor does not exist', [
      { field: 'doctorId', message: `No doctor found with id ${doctorId}` },
    ]);
  }

  return new mongoose.Types.ObjectId(doctorId);
}

export async function listPatients(query: ListPatientsQuery): Promise<{
  patients: PatientResponseDto[];
  pagination: PaginationMetadata;
}> {
  const filter: FilterQuery<IPatient> = {};

  if (query.search) {
    const safeRegex = new RegExp(escapeRegex(query.search), 'i');
    filter.$or = [
      { name: safeRegex },
      { condition: safeRegex },
      { contact: safeRegex },
      { email: safeRegex },
    ];
  }

  if (query.doctorId) {
    filter.doctorId = new mongoose.Types.ObjectId(query.doctorId);
  }

  if (query.condition && query.condition !== 'All') {
    filter.condition = new RegExp(escapeRegex(query.condition), 'i');
  }

  if (query.status) {
    filter.status = query.status;
  }

  const fromStr = query.dateFrom || query.startDate;
  const toStr = query.dateTo || query.endDate;
  const dateRange = buildDateRangeFilter(fromStr, toStr);
  if (dateRange) {
    if (
      fromStr &&
      toStr &&
      fromStr === toStr &&
      /^\d{4}-\d{2}-\d{2}$/.test(fromStr)
    ) {
      filter.$and = [
        ...(Array.isArray(filter.$and) ? filter.$and : []),
        {
          $or: [{ visitDate: fromStr }, { createdAt: dateRange }],
        },
      ];
    } else {
      filter.createdAt = dateRange;
    }
  }

  const { page, limit, skip } = parsePagination(query.page, query.limit);

  const [total, patients] = await Promise.all([
    Patient.countDocuments(filter),
    Patient.find(filter)
      .populate('doctorId', 'name specialization hospital email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
  ]);

  return {
    patients: patients.map(formatPatient),
    pagination: buildPaginationMeta(total, page, limit),
  };
}

export async function getPatientById(id: string): Promise<PatientResponseDto> {
  const patient = await Patient.findById(id).populate(
    'doctorId',
    'name specialization hospital email phone'
  );

  if (!patient) {
    throw ApiError.notFound('Patient not found');
  }

  return formatPatient(patient);
}

export async function createPatient(
  input: CreatePatientInput
): Promise<PatientResponseDto> {
  const resolvedDoctorId = input.doctorId || input.assignedDoctorId;
  if (!resolvedDoctorId) {
    throw ApiError.badRequest('doctorId is required', [
      { field: 'doctorId', message: 'doctorId is required' },
    ]);
  }

  const verifiedDoctorObjectId = await verifyDoctorExists(resolvedDoctorId);

  const resolvedContact = input.contact || input.phone || input.email;
  if (!resolvedContact) {
    throw ApiError.badRequest('contact is required', [
      { field: 'contact', message: 'contact is required' },
    ]);
  }

  const patient = await Patient.create({
    name: input.name,
    doctorId: verifiedDoctorObjectId,
    condition: input.condition,
    contact: resolvedContact,
    status: input.status ?? 'Under Observation',
    age: input.age,
    gender: input.gender,
    email: input.email,
    visitDate: input.visitDate ?? new Date().toISOString().slice(0, 10),
    notes: input.notes,
  });

  const populated = await Patient.findById(patient._id).populate(
    'doctorId',
    'name specialization hospital email phone'
  );

  return formatPatient(populated || patient);
}

export async function updatePatient(
  id: string,
  input: UpdatePatientInput
): Promise<PatientResponseDto> {
  const updateFields: Record<string, unknown> = {};

  if (input.name !== undefined) updateFields.name = input.name;
  if (input.condition !== undefined) updateFields.condition = input.condition;
  if (input.status !== undefined) updateFields.status = input.status;
  if (input.age !== undefined) updateFields.age = input.age;
  if (input.gender !== undefined) updateFields.gender = input.gender;
  if (input.email !== undefined) updateFields.email = input.email;
  if (input.visitDate !== undefined) updateFields.visitDate = input.visitDate;
  if (input.notes !== undefined) updateFields.notes = input.notes;

  const resolvedContact = input.contact ?? input.phone;
  if (resolvedContact !== undefined) {
    updateFields.contact = resolvedContact;
  }

  const hasDoctorUpdate =
    input.doctorId !== undefined || input.assignedDoctorId !== undefined;

  if (hasDoctorUpdate) {
    const incomingDoctorId =
      input.doctorId !== undefined ? input.doctorId : input.assignedDoctorId;

    if (incomingDoctorId === null) {
      updateFields.doctorId = null;
    } else if (incomingDoctorId) {
      updateFields.doctorId = await verifyDoctorExists(incomingDoctorId);
    }
  }

  const updated = await Patient.findByIdAndUpdate(
    id,
    { $set: updateFields },
    { new: true, runValidators: true }
  ).populate('doctorId', 'name specialization hospital email phone');

  if (!updated) {
    throw ApiError.notFound('Patient not found');
  }

  return formatPatient(updated);
}

export async function deletePatient(id: string): Promise<{ id: string }> {
  const deleted = await Patient.findByIdAndDelete(id);
  if (!deleted) {
    throw ApiError.notFound('Patient not found');
  }

  return { id: deleted.id };
}
