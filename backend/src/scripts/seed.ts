import { connectDatabase, disconnectDatabase } from '../config/db';
import { Doctor } from '../models/doctor.model';
import { Patient } from '../models/patient.model';
import { seedAdminFromEnvIfConfigured } from '../services/auth.service';

const SAMPLE_DOCTORS = [
  {
    name: 'Dr. Elena Rostova',
    specialization: 'Cardiology',
    hospital: 'St. Jude Medical Center',
    hospitalAddress: '450 Clinical Plaza, Boston, MA',
    phone: '+1-617-555-0142',
    email: 'elena.rostova@stjude.example.org',
    status: 'Available Now' as const,
    bio: 'Board-certified interventional cardiologist with 12 years of acute care experience.',
    tags: ['Cardiology', 'Echocardiography', 'Attending'],
  },
  {
    name: 'Dr. Marcus Vance',
    specialization: 'Neurology',
    hospital: 'Mercy General Hospital',
    hospitalAddress: '1200 Mercy Way, Chicago, IL',
    phone: '+1-312-555-0188',
    email: 'marcus.vance@mercygeneral.example.org',
    status: 'In Consultation' as const,
    bio: 'Specialist in stroke recovery and neuromuscular diagnostics.',
    tags: ['Neurology', 'Stroke Care'],
  },
  {
    name: 'Dr. Priya Nair',
    specialization: 'Pediatrics',
    hospital: 'Beacon Children Hospital',
    hospitalAddress: '88 Harbor Blvd, Seattle, WA',
    phone: '+1-206-555-0124',
    email: 'priya.nair@beaconchildrens.example.org',
    status: 'Available Now' as const,
    bio: 'Pediatric pulmonology and developmental medicine specialist.',
    tags: ['Pediatrics', 'Outpatient Care'],
  },
];

async function runSeed() {
  try {
    await connectDatabase();
    await seedAdminFromEnvIfConfigured();

    const existingDoctors = await Doctor.countDocuments();
    if (existingDoctors === 0) {
      const insertedDoctors = await Doctor.insertMany(SAMPLE_DOCTORS);
      console.info(`Seeded ${insertedDoctors.length} sample doctors.`);

      const existingPatients = await Patient.countDocuments();
      if (existingPatients === 0) {
        await Patient.insertMany([
          {
            name: 'Arthur Pendelton',
            doctorId: insertedDoctors[0]._id,
            condition: 'Atrial Fibrillation',
            contact: '+1-617-555-0191',
            status: 'Stable',
            age: 64,
            gender: 'Male',
          },
          {
            name: 'Clara Morales',
            doctorId: insertedDoctors[0]._id,
            condition: 'Hypertension',
            contact: '+1-617-555-0192',
            status: 'Recovering',
            age: 52,
            gender: 'Female',
          },
          {
            name: 'Liam O’Connor',
            doctorId: insertedDoctors[1]._id,
            condition: 'Migraine Aura',
            contact: '+1-312-555-0177',
            status: 'Under Observation',
            age: 34,
            gender: 'Male',
          },
          {
            name: 'Maya Lin',
            doctorId: insertedDoctors[2]._id,
            condition: 'Acute Bronchitis',
            contact: '+1-206-555-0165',
            status: 'Discharged',
            age: 9,
            gender: 'Female',
          },
        ]);
        console.info('Seeded 4 sample patients.');
      }
    } else {
      console.info('Doctors collection already populated; skipping sample seed.');
    }
  } catch (error) {
    console.error(
      'Seed failed:',
      error instanceof Error ? error.message : String(error)
    );
    process.exitCode = 1;
  } finally {
    await disconnectDatabase();
  }
}

void runSeed();
