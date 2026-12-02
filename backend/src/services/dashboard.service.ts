import mongoose, { FilterQuery } from 'mongoose';
import { Doctor, IDoctor } from '../models/doctor.model';
import { IPatient, Patient } from '../models/patient.model';
import { buildDateRangeFilter, escapeRegex } from '../utils/sanitize';

export interface DashboardQuery {
  dateFrom?: string;
  dateTo?: string;
  startDate?: string;
  endDate?: string;
  specialization?: string;
  months?: number;
  limit?: number;
}

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

async function getScopedDoctorIds(
  specialization?: string
): Promise<mongoose.Types.ObjectId[] | null> {
  if (!specialization || specialization === 'All') {
    return null;
  }

  const docs = await Doctor.find(
    { specialization: new RegExp(`^${escapeRegex(specialization)}$`, 'i') },
    { _id: 1 }
  );
  return docs.map((d) => d._id);
}

export async function getDashboardStats(query: DashboardQuery) {
  const dateRange = buildDateRangeFilter(
    query.dateFrom || query.startDate,
    query.dateTo || query.endDate
  );

  const doctorFilter: FilterQuery<IDoctor> = {};
  if (query.specialization && query.specialization !== 'All') {
    doctorFilter.specialization = new RegExp(
      `^${escapeRegex(query.specialization)}$`,
      'i'
    );
  }
  if (dateRange) {
    doctorFilter.createdAt = dateRange;
  }

  const scopedDoctorIds = await getScopedDoctorIds(query.specialization);

  const patientFilter: FilterQuery<IPatient> = {};
  if (scopedDoctorIds !== null) {
    patientFilter.doctorId = { $in: scopedDoctorIds };
  }
  if (dateRange) {
    patientFilter.createdAt = dateRange;
  }

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setUTCDate(thirtyDaysAgo.getUTCDate() - 30);

  const newPatientFilter: FilterQuery<IPatient> = {
    ...patientFilter,
    ...(dateRange ? {} : { createdAt: { $gte: thirtyDaysAgo } }),
  };

  const [
    totalDoctors,
    activeDoctors,
    totalPatients,
    newPatients,
    statusBreakdown,
  ] = await Promise.all([
    Doctor.countDocuments(doctorFilter),
    Doctor.countDocuments({
      ...doctorFilter,
      status: { $in: ['Available Now', 'In Consultation'] },
    }),
    Patient.countDocuments(patientFilter),
    Patient.countDocuments(newPatientFilter),
    Patient.aggregate<{ _id: string; count: number }>([
      { $match: patientFilter },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
  ]);

  const statusMap = new Map<string, number>();
  for (const row of statusBreakdown) {
    statusMap.set(row._id, row.count);
  }

  const criticalCases = statusMap.get('Critical') ?? 0;
  const recoveringCases = statusMap.get('Recovering') ?? 0;
  const dischargedCases = statusMap.get('Discharged') ?? 0;

  const averagePatientsPerDoctor =
    totalDoctors > 0
      ? Number((totalPatients / totalDoctors).toFixed(2))
      : 0;

  const recoveryRate =
    totalPatients > 0
      ? Number((((recoveringCases + dischargedCases) / totalPatients) * 100).toFixed(1))
      : 0;

  return {
    totalDoctors,
    activeDoctors,
    totalPatients,
    newPatients,
    criticalCases,
    dischargedCases,
    averagePatientsPerDoctor,
    recoveryRate,
  };
}

export async function getPatientsPerDoctor(query: DashboardQuery) {
  const dateRange = buildDateRangeFilter(
    query.dateFrom || query.startDate,
    query.dateTo || query.endDate
  );

  const doctorMatch: FilterQuery<IDoctor> = {};
  if (query.specialization && query.specialization !== 'All') {
    doctorMatch.specialization = new RegExp(
      `^${escapeRegex(query.specialization)}$`,
      'i'
    );
  }

  const patientLookupMatch: Record<string, unknown>[] = [
    { $eq: ['$doctorId', '$$docId'] },
  ];
  if (dateRange?.$gte) {
    patientLookupMatch.push({ $gte: ['$createdAt', dateRange.$gte] });
  }
  if (dateRange?.$lte) {
    patientLookupMatch.push({ $lte: ['$createdAt', dateRange.$lte] });
  }

  const rows = await Doctor.aggregate<{
    doctorId: mongoose.Types.ObjectId;
    doctorName: string;
    specialization: string;
    hospital: string;
    patientCount: number;
  }>([
    { $match: doctorMatch },
    {
      $lookup: {
        from: 'patients',
        let: { docId: '$_id' },
        pipeline: [
          {
            $match: {
              $expr: { $and: patientLookupMatch },
            },
          },
          { $project: { _id: 1 } },
        ],
        as: 'patients',
      },
    },
    {
      $project: {
        _id: 0,
        doctorId: '$_id',
        doctorName: '$name',
        specialization: '$specialization',
        hospital: '$hospital',
        patientCount: { $size: '$patients' },
      },
    },
    { $sort: { patientCount: -1, doctorName: 1 } },
  ]);

  return rows.map((row) => {
    const cleanName = row.doctorName.replace(/^Dr\.\s*/i, '').trim();
    const parts = cleanName.split(/\s+/);
    const shortName =
      parts.length > 1 ? `Dr. ${parts[parts.length - 1]}` : row.doctorName;

    return {
      doctorId: String(row.doctorId),
      doctorName: row.doctorName,
      shortName,
      specialization: row.specialization,
      hospital: row.hospital,
      patientCount: row.patientCount,
    };
  });
}

export async function getMonthlyStatistics(query: DashboardQuery) {
  const monthsWindow = query.months ?? 6;
  const dateRange = buildDateRangeFilter(
    query.dateFrom || query.startDate,
    query.dateTo || query.endDate
  );

  const scopedDoctorIds = await getScopedDoctorIds(query.specialization);

  const now = new Date();
  const defaultStart = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (monthsWindow - 1), 1)
  );

  const matchStage: FilterQuery<IPatient> = {
    createdAt: dateRange ?? { $gte: defaultStart },
  };
  if (scopedDoctorIds !== null) {
    matchStage.doctorId = { $in: scopedDoctorIds };
  }

  const aggregated = await Patient.aggregate<{
    _id: { year: number; month: number };
    totalPatients: number;
    activeCases: number;
    discharged: number;
  }>([
    { $match: matchStage },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
        },
        totalPatients: { $sum: 1 },
        activeCases: {
          $sum: {
            $cond: [{ $ne: ['$status', 'Discharged'] }, 1, 0],
          },
        },
        discharged: {
          $sum: {
            $cond: [{ $eq: ['$status', 'Discharged'] }, 1, 0],
          },
        },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  return aggregated.map((entry) => {
    const monthLabel = MONTH_NAMES[entry._id.month - 1] || String(entry._id.month);
    return {
      year: entry._id.year,
      monthNumber: entry._id.month,
      month: `${monthLabel} ${entry._id.year}`,
      newPatients: entry.totalPatients,
      totalPatients: entry.totalPatients,
      activeCases: entry.activeCases,
      discharged: entry.discharged,
    };
  });
}

export async function getRecentActivity(query: DashboardQuery) {
  const limit = query.limit ?? 5;
  const dateRange = buildDateRangeFilter(
    query.dateFrom || query.startDate,
    query.dateTo || query.endDate
  );

  const doctorFilter: FilterQuery<IDoctor> = {};
  if (query.specialization && query.specialization !== 'All') {
    doctorFilter.specialization = new RegExp(
      `^${escapeRegex(query.specialization)}$`,
      'i'
    );
  }
  if (dateRange) {
    doctorFilter.createdAt = dateRange;
  }

  const scopedDoctorIds = await getScopedDoctorIds(query.specialization);
  const patientFilter: FilterQuery<IPatient> = {};
  if (scopedDoctorIds !== null) {
    patientFilter.doctorId = { $in: scopedDoctorIds };
  }
  if (dateRange) {
    patientFilter.createdAt = dateRange;
  }

  const [recentDoctors, recentPatients] = await Promise.all([
    Doctor.find(doctorFilter).sort({ createdAt: -1 }).limit(limit),
    Patient.find(patientFilter)
      .populate('doctorId', 'name specialization hospital email phone')
      .sort({ createdAt: -1 })
      .limit(limit),
  ]);

  const recentDoctorIds = recentDoctors.map((doc) => doc._id);
  const doctorPatientCounts =
    recentDoctorIds.length > 0
      ? await Patient.aggregate<{ _id: mongoose.Types.ObjectId; count: number }>([
          { $match: { doctorId: { $in: recentDoctorIds } } },
          { $group: { _id: '$doctorId', count: { $sum: 1 } } },
        ])
      : [];

  const countMap = new Map<string, number>();
  for (const row of doctorPatientCounts) {
    countMap.set(String(row._id), row.count);
  }

  const formattedRecentDoctors = recentDoctors.map((doc) => ({
    ...doc.toJSON(),
    patientCount: countMap.get(String(doc._id)) ?? 0,
  }));

  const formattedRecentPatients = recentPatients.map((pat) => {
    const populated = pat.doctorId as unknown as
      | {
          _id: mongoose.Types.ObjectId;
          name: string;
          specialization: string;
          hospital: string;
          email: string;
          phone: string;
        }
      | mongoose.Types.ObjectId
      | null;

    let doctorIdStr: string | null = null;
    let doctorSummary: {
      id: string;
      name: string;
      specialization: string;
      hospital: string;
      email: string;
      phone: string;
    } | null = null;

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
      id: pat.id,
      name: pat.name,
      doctorId: doctorIdStr,
      doctor: doctorSummary,
      condition: pat.condition,
      contact: pat.contact,
      status: pat.status,
      ...(pat.age !== undefined ? { age: pat.age } : {}),
      ...(pat.gender ? { gender: pat.gender } : {}),
      ...(pat.email ? { email: pat.email } : {}),
      ...(pat.visitDate ? { visitDate: pat.visitDate } : {}),
      ...(pat.notes ? { notes: pat.notes } : {}),
      createdAt: pat.createdAt,
      updatedAt: pat.updatedAt,
    };
  });

  const timeline = [
    ...recentDoctors.map((doc) => ({
      type: 'doctor' as const,
      id: doc.id,
      title: doc.name,
      subtitle: `${doc.specialization} · ${doc.hospital}`,
      status: doc.status,
      createdAt: doc.createdAt,
    })),
    ...formattedRecentPatients.map((pat) => ({
      type: 'patient' as const,
      id: pat.id,
      title: pat.name,
      subtitle: pat.doctor?.name
        ? `${pat.condition} · Assigned to ${pat.doctor.name}`
        : pat.condition,
      status: pat.status,
      createdAt: pat.createdAt,
    })),
  ]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit * 2);

  return {
    recentDoctors: formattedRecentDoctors,
    recentPatients: formattedRecentPatients,
    timeline,
  };
}
