import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-only-ephemeral-secret-32-chars-min';
process.env.CLIENT_URL = 'http://localhost:3000';

import crypto from 'crypto';
import express from 'express';
import { app } from '../src/app';
import { connectDatabase, disconnectDatabase } from '../src/config/db';
import {
  parseAllowedOrigins,
  parseAllowInitialSetup,
  resolveJwtExpiresIn,
  validateProductionJwtSecret,
  validateProductionMongoUri,
} from '../src/config/env';
import {
  errorHandler,
  sanitizeErrorMessage,
} from '../src/middleware/error.middleware';
import { Admin } from '../src/models/admin.model';
import { Doctor } from '../src/models/doctor.model';
import { Patient } from '../src/models/patient.model';
import { RevokedToken } from '../src/models/revokedToken.model';

let mongoServer: MongoMemoryServer;

describe('Doctor Tracker REST API', () => {
  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await connectDatabase(mongoServer.getUri());
  });

  afterAll(async () => {
    await disconnectDatabase();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  beforeEach(async () => {
    await Promise.all([
      Admin.deleteMany({}),
      Doctor.deleteMany({}),
      Patient.deleteMany({}),
      RevokedToken.deleteMany({}),
    ]);
  });

  async function createAuthenticatedAdmin() {
    const setupRes = await request(app).post('/api/auth/setup').send({
      name: 'Dr. Admin Coordinator',
      email: 'admin@doctortracker.test',
      password: 'StrongPassword123!',
    });

    expect(setupRes.status).toBe(201);
    return setupRes.body.data.token as string;
  }

  describe('Health Check', () => {
    it('GET /api/health returns connected status', async () => {
      const res = await request(app).get('/api/health');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('ok');
      expect(res.body.data.database).toBe('connected');
    });
  });

  describe('Authentication', () => {
    it('supports setup, login, me, logout, and revokes token after logout', async () => {
      const setupRes = await request(app).post('/api/auth/setup').send({
        name: 'Clinical Admin',
        email: 'admin@clinic.test',
        password: 'SecurePassword99!',
      });

      expect(setupRes.status).toBe(201);
      expect(setupRes.body.success).toBe(true);
      expect(setupRes.body.data.user.email).toBe('admin@clinic.test');
      expect(setupRes.body.data.user.passwordHash).toBeUndefined();

      // Second setup attempt must be blocked
      const secondSetup = await request(app).post('/api/auth/setup').send({
        name: 'Another Admin',
        email: 'other@clinic.test',
        password: 'SecurePassword99!',
      });
      expect(secondSetup.status).toBe(409);

      // Invalid password rejected
      const badLogin = await request(app).post('/api/auth/login').send({
        email: 'admin@clinic.test',
        password: 'WrongPassword123',
      });
      expect(badLogin.status).toBe(401);
      expect(badLogin.body.success).toBe(false);

      // Valid login returns JWT
      const loginRes = await request(app).post('/api/auth/login').send({
        email: 'admin@clinic.test',
        password: 'SecurePassword99!',
      });
      expect(loginRes.status).toBe(200);
      expect(loginRes.body.success).toBe(true);
      const token = loginRes.body.data.token as string;
      expect(token).toBeTruthy();

      // GET /api/auth/me returns profile
      const meRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);
      expect(meRes.status).toBe(200);
      expect(meRes.body.data.email).toBe('admin@clinic.test');
      expect(meRes.body.data.passwordHash).toBeUndefined();

      // POST /api/auth/logout revokes token
      const logoutRes = await request(app)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${token}`);
      expect(logoutRes.status).toBe(200);
      expect(logoutRes.body.data.loggedOut).toBe(true);

      // Using revoked token fails with 401
      const meAfterLogout = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);
      expect(meAfterLogout.status).toBe(401);
    });

    it('rejects unauthenticated access to protected routes', async () => {
      const res = await request(app).get('/api/doctors');
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe('Doctor Management CRUD, Search, Pagination & Date Filtering', () => {
    it('performs full CRUD, search, pagination, and date-based filtering', async () => {
      const token = await createAuthenticatedAdmin();

      const doc1 = await request(app)
        .post('/api/doctors')
        .set('Authorization', `Bearer ${token}`)
        .send({
          name: 'Dr. Elena Rostova',
          specialization: 'Cardiology',
          hospital: 'St. Jude Medical Center',
          phone: '+1-617-555-0142',
          email: 'elena@stjude.test',
        });
      expect(doc1.status).toBe(201);
      const doc1Id = doc1.body.data.id as string;

      const doc2 = await request(app)
        .post('/api/doctors')
        .set('Authorization', `Bearer ${token}`)
        .send({
          name: 'Dr. Marcus Vance',
          specialization: 'Neurology',
          hospital: 'Mercy General Hospital',
          phone: '+1-312-555-0188',
          email: 'marcus@mercy.test',
        });
      expect(doc2.status).toBe(201);

      // Duplicate email returns 409
      const dupDoc = await request(app)
        .post('/api/doctors')
        .set('Authorization', `Bearer ${token}`)
        .send({
          name: 'Dr. Duplicate',
          specialization: 'Neurology',
          hospital: 'Mercy General Hospital',
          phone: '+1-312-555-0199',
          email: 'marcus@mercy.test',
        });
      expect(dupDoc.status).toBe(409);

      // Pagination check
      const listPage1 = await request(app)
        .get('/api/doctors?page=1&limit=1')
        .set('Authorization', `Bearer ${token}`);
      expect(listPage1.status).toBe(200);
      expect(listPage1.body.data).toHaveLength(1);
      expect(listPage1.body.pagination).toMatchObject({
        total: 2,
        page: 1,
        limit: 1,
        totalPages: 2,
        hasNextPage: true,
        hasPrevPage: false,
      });

      // Search by hospital/specialization/name
      const searchRes = await request(app)
        .get('/api/doctors?search=Cardiology')
        .set('Authorization', `Bearer ${token}`);
      expect(searchRes.status).toBe(200);
      expect(searchRes.body.data).toHaveLength(1);
      expect(searchRes.body.data[0].name).toBe('Dr. Elena Rostova');

      // Date filtering
      const today = new Date().toISOString().slice(0, 10);
      const dateFiltered = await request(app)
        .get(`/api/doctors?dateFrom=${today}&dateTo=${today}`)
        .set('Authorization', `Bearer ${token}`);
      expect(dateFiltered.status).toBe(200);
      expect(dateFiltered.body.data).toHaveLength(2);

      // Get by ID
      const getOne = await request(app)
        .get(`/api/doctors/${doc1Id}`)
        .set('Authorization', `Bearer ${token}`);
      expect(getOne.status).toBe(200);
      expect(getOne.body.data.email).toBe('elena@stjude.test');

      // Update
      const updateRes = await request(app)
        .put(`/api/doctors/${doc1Id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ hospital: 'Boston Heart Institute' });
      expect(updateRes.status).toBe(200);
      expect(updateRes.body.data.hospital).toBe('Boston Heart Institute');

      // Delete
      const delRes = await request(app)
        .delete(`/api/doctors/${doc1Id}`)
        .set('Authorization', `Bearer ${token}`);
      expect(delRes.status).toBe(200);

      const getDeleted = await request(app)
        .get(`/api/doctors/${doc1Id}`)
        .set('Authorization', `Bearer ${token}`);
      expect(getDeleted.status).toBe(404);
    });
  });

  describe('Patient Management CRUD, Filters & Doctor Validation', () => {
    it('validates doctorId before assignment and supports search, filters, and CRUD', async () => {
      const token = await createAuthenticatedAdmin();

      const docRes = await request(app)
        .post('/api/doctors')
        .set('Authorization', `Bearer ${token}`)
        .send({
          name: 'Dr. Priya Nair',
          specialization: 'Pediatrics',
          hospital: 'Beacon Childrens',
          phone: '+1-206-555-0124',
          email: 'priya@beacon.test',
        });
      const doctorId = docRes.body.data.id as string;

      // Reject non-existent doctorId
      const fakeDoctorId = new mongoose.Types.ObjectId().toString();
      const badPatient = await request(app)
        .post('/api/patients')
        .set('Authorization', `Bearer ${token}`)
        .send({
          name: 'Invalid Doctor Patient',
          doctorId: fakeDoctorId,
          condition: 'Asthma',
          contact: '+1-206-555-0100',
        });
      expect(badPatient.status).toBe(404);

      // Create valid patients
      const p1 = await request(app)
        .post('/api/patients')
        .set('Authorization', `Bearer ${token}`)
        .send({
          name: 'Maya Lin',
          doctorId,
          condition: 'Acute Bronchitis',
          contact: '+1-206-555-0165',
          status: 'Discharged',
        });
      expect(p1.status).toBe(201);
      expect(p1.body.data.doctor.name).toBe('Dr. Priya Nair');
      const patientId = p1.body.data.id as string;

      const p2 = await request(app)
        .post('/api/patients')
        .set('Authorization', `Bearer ${token}`)
        .send({
          name: 'Liam Carter',
          doctorId,
          condition: 'Asthma',
          contact: '+1-206-555-0180',
          status: 'Critical',
        });
      expect(p2.status).toBe(201);

      // Filter by doctorId and condition
      const filtered = await request(app)
        .get(`/api/patients?doctorId=${doctorId}&condition=Asthma`)
        .set('Authorization', `Bearer ${token}`);
      expect(filtered.status).toBe(200);
      expect(filtered.body.data).toHaveLength(1);
      expect(filtered.body.data[0].name).toBe('Liam Carter');

      // Search
      const searched = await request(app)
        .get('/api/patients?search=Bronchitis')
        .set('Authorization', `Bearer ${token}`);
      expect(searched.status).toBe(200);
      expect(searched.body.data).toHaveLength(1);
      expect(searched.body.data[0].name).toBe('Maya Lin');

      // Get by ID
      const getOne = await request(app)
        .get(`/api/patients/${patientId}`)
        .set('Authorization', `Bearer ${token}`);
      expect(getOne.status).toBe(200);
      expect(getOne.body.data.condition).toBe('Acute Bronchitis');

      // Update with invalid doctorId fails
      const badUpdate = await request(app)
        .put(`/api/patients/${patientId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ doctorId: fakeDoctorId });
      expect(badUpdate.status).toBe(404);

      // Valid update
      const goodUpdate = await request(app)
        .put(`/api/patients/${patientId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ condition: 'Recovered Bronchitis', status: 'Recovering' });
      expect(goodUpdate.status).toBe(200);
      expect(goodUpdate.body.data.condition).toBe('Recovered Bronchitis');

      // Delete
      const delRes = await request(app)
        .delete(`/api/patients/${patientId}`)
        .set('Authorization', `Bearer ${token}`);
      expect(delRes.status).toBe(200);
    });
  });

  describe('Dashboard Analytics (Real MongoDB Aggregations)', () => {
    it('computes real stats, patients per doctor, monthly statistics, and recent activity', async () => {
      const token = await createAuthenticatedAdmin();

      const d1 = await request(app)
        .post('/api/doctors')
        .set('Authorization', `Bearer ${token}`)
        .send({
          name: 'Dr. Alice Chen',
          specialization: 'Cardiology',
          hospital: 'Metro Heart',
          phone: '+1-415-555-0101',
          email: 'alice@metro.test',
        });
      const d2 = await request(app)
        .post('/api/doctors')
        .set('Authorization', `Bearer ${token}`)
        .send({
          name: 'Dr. Bob Patel',
          specialization: 'Orthopedics',
          hospital: 'Metro Ortho',
          phone: '+1-415-555-0102',
          email: 'bob@metro.test',
        });

      const d1Id = d1.body.data.id as string;
      const d2Id = d2.body.data.id as string;

      await request(app)
        .post('/api/patients')
        .set('Authorization', `Bearer ${token}`)
        .send({
          name: 'Patient One',
          doctorId: d1Id,
          condition: 'Arrhythmia',
          contact: '555-1001',
          status: 'Recovering',
        });
      await request(app)
        .post('/api/patients')
        .set('Authorization', `Bearer ${token}`)
        .send({
          name: 'Patient Two',
          doctorId: d1Id,
          condition: 'Hypertension',
          contact: '555-1002',
          status: 'Discharged',
        });
      await request(app)
        .post('/api/patients')
        .set('Authorization', `Bearer ${token}`)
        .send({
          name: 'Patient Three',
          doctorId: d2Id,
          condition: 'ACL Tear',
          contact: '555-1003',
          status: 'Critical',
        });

      const statsRes = await request(app)
        .get('/api/dashboard/stats')
        .set('Authorization', `Bearer ${token}`);
      expect(statsRes.status).toBe(200);
      expect(statsRes.body.data).toMatchObject({
        totalDoctors: 2,
        totalPatients: 3,
        newPatients: 3,
        criticalCases: 1,
        dischargedCases: 1,
        averagePatientsPerDoctor: 1.5,
      });

      const perDocRes = await request(app)
        .get('/api/dashboard/patients-per-doctor')
        .set('Authorization', `Bearer ${token}`);
      expect(perDocRes.status).toBe(200);
      expect(perDocRes.body.data).toHaveLength(2);
      expect(perDocRes.body.data[0].patientCount).toBe(2);
      expect(perDocRes.body.data[1].patientCount).toBe(1);

      const monthlyRes = await request(app)
        .get('/api/dashboard/monthly-statistics')
        .set('Authorization', `Bearer ${token}`);
      expect(monthlyRes.status).toBe(200);
      expect(monthlyRes.body.data.length).toBeGreaterThanOrEqual(1);
      expect(monthlyRes.body.data[0].totalPatients).toBe(3);

      const recentRes = await request(app)
        .get('/api/dashboard/recent-activity')
        .set('Authorization', `Bearer ${token}`);
      expect(recentRes.status).toBe(200);
      expect(recentRes.body.data.recentDoctors).toHaveLength(2);
      expect(recentRes.body.data.recentPatients).toHaveLength(3);
      expect(recentRes.body.data.timeline.length).toBeGreaterThanOrEqual(5);

      const recentAlice = recentRes.body.data.recentDoctors.find(
        (doc: { id: string }) => doc.id === d1Id
      );
      expect(recentAlice?.patientCount).toBe(2);

      const firstRecentPatient = recentRes.body.data.recentPatients[0];
      expect(typeof firstRecentPatient.doctorId).toBe('string');
      expect(firstRecentPatient.doctor).toMatchObject({
        id: expect.any(String),
        name: expect.any(String),
        specialization: expect.any(String),
      });
      expect(recentRes.body.data.timeline[0]).toMatchObject({
        type: expect.stringMatching(/^(doctor|patient)$/),
        id: expect.any(String),
        title: expect.any(String),
        subtitle: expect.any(String),
        status: expect.any(String),
      });
    });
  });

  describe('Input Sanitization & Error Handling', () => {
    it('strips NoSQL operator keys and handles invalid ObjectIds cleanly', async () => {
      const token = await createAuthenticatedAdmin();

      const invalidIdRes = await request(app)
        .get('/api/doctors/not-a-valid-object-id')
        .set('Authorization', `Bearer ${token}`);
      expect(invalidIdRes.status).toBe(400);
      expect(invalidIdRes.body.success).toBe(false);
      expect(Array.isArray(invalidIdRes.body.errors)).toBe(true);

      const injectionLogin = await request(app)
        .post('/api/auth/login')
        .send({
          email: { $ne: '' },
          password: { $gt: '' },
        });
      expect(injectionLogin.status).toBe(400);
      expect(injectionLogin.body.success).toBe(false);
    });
  });

  describe('Priority 1 Security Hardening', () => {
    it('enforces production JWT_SECRET minimum length and rejects placeholders', () => {
      expect(() => validateProductionJwtSecret('')).toThrow(/must be set/i);
      expect(() => validateProductionJwtSecret('short-secret-123')).toThrow(
        /at least 32 characters/i
      );
      expect(() =>
        validateProductionJwtSecret('YOUR_GENERATED_RANDOM_SECRET_VALUE_12345')
      ).toThrow(/placeholder/i);
      expect(() =>
        validateProductionJwtSecret('changeme-production-jwt-secret-1234567890')
      ).toThrow(/placeholder/i);
      expect(() => validateProductionJwtSecret('a'.repeat(48))).toThrow(
        /repeated character/i
      );

      const strongSecret = crypto.randomBytes(32).toString('hex');
      expect(() => validateProductionJwtSecret(strongSecret)).not.toThrow();
    });

    it('sanitizes MongoDB URIs, credentials, and tokens in unhandled error responses', async () => {
      const sampleJwt =
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NSJ9.signaturePart123';
      const rawMessage = `Connection failed for mongodb+srv://dbuser:SuperSecretPass99@cluster0.example.mongodb.net/doctor_tracker with Bearer ${sampleJwt}, Bearer opaqueToken98765 and password=TopSecretValue`;

      const sanitized = sanitizeErrorMessage(rawMessage);
      expect(sanitized).not.toContain('SuperSecretPass99');
      expect(sanitized).not.toContain(sampleJwt);
      expect(sanitized).not.toContain('opaqueToken98765');
      expect(sanitized).not.toContain('TopSecretValue');
      expect(sanitized).toContain('<redacted>@');
      expect(sanitized).toContain('Bearer <redacted-jwt>');
      expect(sanitized).toContain('Bearer <redacted>');

      const miniApp = express();
      miniApp.get('/boom', (_req, _res, next) => {
        next(new Error(rawMessage));
      });
      miniApp.use(errorHandler);

      const res = await request(miniApp).get('/boom');
      expect(res.status).toBe(500);
      expect(res.body.success).toBe(false);
      expect(Array.isArray(res.body.errors)).toBe(true);
      expect(res.body.message).not.toContain('SuperSecretPass99');
      expect(res.body.message).not.toContain(sampleJwt);
      expect(res.body.message).not.toContain('opaqueToken98765');
      expect(res.body.message).not.toContain('TopSecretValue');
    });

    it('prevents concurrent POST /api/auth/setup requests from creating multiple admins', async () => {
      const concurrentRequests = Array.from({ length: 5 }, (_, idx) =>
        request(app)
          .post('/api/auth/setup')
          .set('X-Forwarded-For', `10.0.1.${idx + 1}`)
          .send({
            name: `Concurrent Admin ${idx + 1}`,
            email: `concurrent-admin-${idx + 1}@clinic.test`,
            password: 'StrongPassword123!',
          })
      );

      const responses = await Promise.all(concurrentRequests);
      const created = responses.filter((res) => res.status === 201);
      const blocked = responses.filter((res) => res.status === 409);

      expect(created).toHaveLength(1);
      expect(blocked).toHaveLength(4);
      expect(await Admin.countDocuments()).toBe(1);
    });

    it('gates POST /api/auth/setup when disabled while preserving login', async () => {
      expect(parseAllowInitialSetup(undefined, 'production')).toBe(false);
      expect(parseAllowInitialSetup('false', 'development')).toBe(false);
      expect(parseAllowInitialSetup('true', 'production')).toBe(true);

      const previousValue = process.env.ALLOW_INITIAL_SETUP;
      try {
        process.env.ALLOW_INITIAL_SETUP = 'false';

        const disabledRes = await request(app)
          .post('/api/auth/setup')
          .set('X-Forwarded-For', '10.0.2.1')
          .send({
            name: 'Blocked Admin',
            email: 'blocked@clinic.test',
            password: 'StrongPassword123!',
          });
        expect(disabledRes.status).toBe(403);
        expect(disabledRes.body.success).toBe(false);
        expect(await Admin.countDocuments()).toBe(0);

        // Temporarily enable to create an admin, then disable again and verify login works
        process.env.ALLOW_INITIAL_SETUP = 'true';
        const setupRes = await request(app)
          .post('/api/auth/setup')
          .set('X-Forwarded-For', '10.0.2.2')
          .send({
            name: 'Primary Admin',
            email: 'primary@clinic.test',
            password: 'StrongPassword123!',
          });
        expect(setupRes.status).toBe(201);

        process.env.ALLOW_INITIAL_SETUP = 'false';
        const loginRes = await request(app)
          .post('/api/auth/login')
          .set('X-Forwarded-For', '10.0.2.3')
          .send({
            email: 'primary@clinic.test',
            password: 'StrongPassword123!',
          });
        expect(loginRes.status).toBe(200);
        expect(loginRes.body.data.token).toBeTruthy();
      } finally {
        if (previousValue === undefined) {
          delete process.env.ALLOW_INITIAL_SETUP;
        } else {
          process.env.ALLOW_INITIAL_SETUP = previousValue;
        }
      }
    });

    it('normalizes empty defaults, rejects wildcard CORS origins, and enforces TLS on production MongoDB URIs', () => {
      expect(resolveJwtExpiresIn('')).toBe('7d');
      expect(resolveJwtExpiresIn('   ')).toBe('7d');
      expect(resolveJwtExpiresIn('12h')).toBe('12h');

      expect(parseAllowedOrigins('', 'development')).toEqual([
        'http://localhost:3000',
      ]);
      expect(
        parseAllowedOrigins(
          'https://medtrack.vercel.app/, https://admin.medtrack.com/',
          'production'
        )
      ).toEqual(['https://medtrack.vercel.app', 'https://admin.medtrack.com']);
      expect(() => parseAllowedOrigins('', 'production')).toThrow(/CLIENT_URL/i);
      expect(() => parseAllowedOrigins('*', 'production')).toThrow(/wildcard/i);
      expect(() =>
        parseAllowedOrigins('https://*.vercel.app', 'production')
      ).toThrow(/wildcard/i);

      expect(() =>
        validateProductionMongoUri(
          'mongodb+srv://user:pass@cluster0.example.mongodb.net/doctor_tracker'
        )
      ).not.toThrow();
      expect(() =>
        validateProductionMongoUri(
          'mongodb://user:pass@db.example.com:27017/doctor_tracker?tls=true'
        )
      ).not.toThrow();
      expect(() => validateProductionMongoUri('')).toThrow(/must be set/i);
      expect(() =>
        validateProductionMongoUri(
          'mongodb://user:pass@db.example.com:27017/doctor_tracker'
        )
      ).toThrow(/TLS/i);
      expect(() =>
        validateProductionMongoUri(
          'mongodb+srv://user:pass@cluster0.example.mongodb.net/doctor_tracker?tls=false'
        )
      ).toThrow(/cannot disable TLS/i);
    });
  });
});
