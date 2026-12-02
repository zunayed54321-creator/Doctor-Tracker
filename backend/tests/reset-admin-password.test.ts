import bcrypt from 'bcryptjs';
import { EventEmitter } from 'events';
import jwt from 'jsonwebtoken';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-only-ephemeral-secret-32-chars-min';
process.env.CLIENT_URL = 'http://localhost:3000';

import { app } from '../src/app';
import { connectDatabase, disconnectDatabase } from '../src/config/db';
import { env } from '../src/config/env';
import { isTokenIssuedBeforePasswordChange } from '../src/middleware/auth.middleware';
import { Admin } from '../src/models/admin.model';
import { RevokedToken } from '../src/models/revokedToken.model';
import {
  HiddenPromptInput,
  promptHiddenPassword,
  resetExistingAdminPassword,
  TARGET_ADMIN_EMAIL,
  validateNewAdminPassword,
} from '../src/scripts/reset-admin-password';
import { BCRYPT_SALT_ROUNDS } from '../src/services/auth.service';

let mongoServer: MongoMemoryServer;

class MockTtyInput extends EventEmitter implements HiddenPromptInput {
  isTTY = true;
  isRaw = false;
  rawModeHistory: boolean[] = [];
  resumed = false;
  paused = false;

  setRawMode(mode: boolean): void {
    this.isRaw = mode;
    this.rawModeHistory.push(mode);
  }

  setEncoding(): void {
    // no-op for mock stream
  }

  resume(): void {
    this.resumed = true;
  }

  pause(): void {
    this.paused = true;
  }
}

describe('CLI Admin Password Reset & JWT Invalidation', () => {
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
    await Promise.all([Admin.deleteMany({}), RevokedToken.deleteMany({})]);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  async function createExistingAdmin(initialPassword = 'InitialStrongPassword123!') {
    const passwordHash = await bcrypt.hash(initialPassword, BCRYPT_SALT_ROUNDS);
    return Admin.create({
      name: 'Zunayed Sheikh',
      email: TARGET_ADMIN_EMAIL,
      passwordHash,
      role: 'admin',
    });
  }

  describe('Password validation & hidden terminal input', () => {
    it('rejects weak, overlong, whitespace-only, repeated, control-char, and mismatched passwords', () => {
      expect(() => validateNewAdminPassword('', '')).toThrow(/empty/i);
      expect(() => validateNewAdminPassword('short12345', 'short12345')).toThrow(
        /at least 12 characters/i
      );
      expect(() =>
        validateNewAdminPassword('a'.repeat(129), 'a'.repeat(129))
      ).toThrow(/at most 128 characters/i);
      expect(() =>
        validateNewAdminPassword('            ', '            ')
      ).toThrow(/whitespace/i);
      expect(() =>
        validateNewAdminPassword('X'.repeat(16), 'X'.repeat(16))
      ).toThrow(/repeated character/i);
      expect(() =>
        validateNewAdminPassword('ValidPass123\u0007!', 'ValidPass123\u0007!')
      ).toThrow(/control characters/i);
      expect(() =>
        validateNewAdminPassword('StrongPassword123!', 'DifferentPassword123!')
      ).toThrow(/does not match/i);

      expect(() =>
        validateNewAdminPassword('StrongClinicalPass2026!', 'StrongClinicalPass2026!')
      ).not.toThrow();
    });

    it('reads password silently in raw mode without echoing characters and supports backspace', async () => {
      const mockInput = new MockTtyInput();
      const writtenChunks: string[] = [];
      const mockOutput = {
        write: (chunk: string) => {
          writtenChunks.push(chunk);
        },
      };

      const promptPromise = promptHiddenPassword(
        'Enter password: ',
        mockInput,
        mockOutput
      );

      mockInput.emit('data', Buffer.from('Secret'));
      mockInput.emit('data', Buffer.from('X'));
      mockInput.emit('data', Buffer.from('\u007f')); // backspace removes X
      mockInput.emit('data', Buffer.from('Pass2026!\r'));

      const entered = await promptPromise;
      expect(entered).toBe('SecretPass2026!');
      expect(writtenChunks).toEqual(['Enter password: ', '\n']);
      expect(writtenChunks.join('')).not.toContain('Secret');
      expect(mockInput.rawModeHistory).toEqual([true, false]);
      expect(mockInput.paused).toBe(true);
    });

    it('rejects Ctrl+C cancellation and non-TTY streams safely', async () => {
      const mockInput = new MockTtyInput();
      const mockOutput = { write: vi.fn() };

      const cancelPromise = promptHiddenPassword(
        'Enter password: ',
        mockInput,
        mockOutput
      );
      mockInput.emit('data', Buffer.from('abc\u0003'));

      await expect(cancelPromise).rejects.toThrow(/cancelled/i);
      expect(mockInput.isRaw).toBe(false);
      expect(mockInput.paused).toBe(true);

      const nonTtyInput = new EventEmitter() as HiddenPromptInput;
      nonTtyInput.isTTY = false;
      await expect(
        promptHiddenPassword('Enter password: ', nonTtyInput, mockOutput)
      ).rejects.toThrow(/Interactive TTY/i);
    });
  });

  describe('Admin document safety & database cleanup', () => {
    it('fails safely if the target Admin does not exist and never creates a new Admin', async () => {
      const connect = vi.fn().mockResolvedValue(undefined);
      const disconnect = vi.fn().mockResolvedValue(undefined);
      const promptPassword = vi.fn();

      await expect(
        resetExistingAdminPassword({ connect, disconnect, promptPassword })
      ).rejects.toThrow(/No existing admin account found/i);

      expect(promptPassword).not.toHaveBeenCalled();
      expect(await Admin.countDocuments()).toBe(0);
      expect(connect).toHaveBeenCalledTimes(1);
      expect(disconnect).toHaveBeenCalledTimes(1);
    });

    it('fails safely if more than one matching Admin document is returned and disconnects cleanly', async () => {
      const existing = await createExistingAdmin();
      const disconnect = vi.fn().mockResolvedValue(undefined);
      const promptPassword = vi.fn();

      vi.spyOn(Admin, 'find').mockResolvedValueOnce([
        existing,
        existing,
      ] as unknown as Awaited<ReturnType<typeof Admin.find>>);

      await expect(
        resetExistingAdminPassword({
          connect: vi.fn().mockResolvedValue(undefined),
          disconnect,
          promptPassword,
        })
      ).rejects.toThrow(/Multiple admin accounts/i);

      expect(promptPassword).not.toHaveBeenCalled();
      expect(disconnect).toHaveBeenCalledTimes(1);
    });

    it('rejects mismatched or weak passwords without modifying existing passwordHash and closes DB connection', async () => {
      const existing = await createExistingAdmin('OldSecurePassword123!');
      const originalHash = existing.passwordHash;
      const disconnect = vi.fn().mockResolvedValue(undefined);

      const mismatchPrompt = vi
        .fn<() => Promise<string>>()
        .mockResolvedValueOnce('NewStrongPassword2026!')
        .mockResolvedValueOnce('DifferentPassword2026!');

      await expect(
        resetExistingAdminPassword({
          connect: vi.fn().mockResolvedValue(undefined),
          disconnect,
          promptPassword: mismatchPrompt,
        })
      ).rejects.toThrow(/does not match/i);

      expect(disconnect).toHaveBeenCalledTimes(1);

      const weakPrompt = vi
        .fn<() => Promise<string>>()
        .mockResolvedValueOnce('short123')
        .mockResolvedValueOnce('short123');

      await expect(
        resetExistingAdminPassword({
          connect: vi.fn().mockResolvedValue(undefined),
          disconnect,
          promptPassword: weakPrompt,
        })
      ).rejects.toThrow(/at least 12 characters/i);

      expect(disconnect).toHaveBeenCalledTimes(2);

      const reloaded = await Admin.findById(existing._id).select('+passwordHash');
      expect(reloaded?.passwordHash).toBe(originalHash);
      expect(reloaded?.passwordChangedAt).toBeUndefined();
    });

    it('hashes the new password with 12 bcrypt rounds, updates only passwordHash/passwordChangedAt, preserves identity, and disconnects', async () => {
      const existing = await createExistingAdmin('InitialStrongPassword123!');
      const originalId = String(existing._id);
      const originalHash = existing.passwordHash;
      const newPassword = 'UpdatedClinicalAdminPass2026!';
      const resetTimestamp = new Date('2026-12-02T10:30:00.500Z');

      const connect = vi.fn().mockResolvedValue(undefined);
      const disconnect = vi.fn().mockResolvedValue(undefined);
      const promptPassword = vi
        .fn<() => Promise<string>>()
        .mockResolvedValueOnce(newPassword)
        .mockResolvedValueOnce(newPassword);

      const result = await resetExistingAdminPassword({
        connect,
        disconnect,
        promptPassword,
        now: () => resetTimestamp,
      });

      expect(connect).toHaveBeenCalledTimes(1);
      expect(disconnect).toHaveBeenCalledTimes(1);
      expect(await Admin.countDocuments()).toBe(1);

      expect(result).toEqual({
        adminId: originalId,
        email: TARGET_ADMIN_EMAIL,
        name: 'Zunayed Sheikh',
        role: 'admin',
        passwordChangedAt: resetTimestamp,
      });

      const updated = await Admin.findById(existing._id).select('+passwordHash');
      expect(updated).not.toBeNull();
      expect(String(updated!._id)).toBe(originalId);
      expect(updated!.name).toBe('Zunayed Sheikh');
      expect(updated!.email).toBe(TARGET_ADMIN_EMAIL);
      expect(updated!.role).toBe('admin');
      expect(updated!.passwordHash).not.toBe(originalHash);
      expect(updated!.passwordHash).toMatch(/^\$2[ab]\$12\$/);
      expect(await bcrypt.compare(newPassword, updated!.passwordHash)).toBe(true);
      expect(
        await bcrypt.compare('InitialStrongPassword123!', updated!.passwordHash)
      ).toBe(false);
      expect(updated!.passwordChangedAt?.getTime()).toBe(
        resetTimestamp.getTime()
      );
    });
  });

  describe('JWT invalidation after passwordChangedAt', () => {
    it('invalidates both modern (iatMs) and legacy (iat-only) JWTs issued before reset while accepting post-reset JWTs', async () => {
      const oldPassword = 'InitialStrongPassword123!';
      const newPassword = 'RotatedStrongPassword2026!';
      const existing = await createExistingAdmin(oldPassword);

      // 1. Issue a modern JWT via POST /api/auth/login before reset
      const loginBefore = await request(app).post('/api/auth/login').send({
        email: TARGET_ADMIN_EMAIL,
        password: oldPassword,
      });
      expect(loginBefore.status).toBe(200);
      const preResetModernToken = loginBefore.body.data.token as string;

      // 2. Issue a legacy JWT (without iatMs claim) before reset
      const preResetLegacyToken = jwt.sign(
        {
          sub: existing.id,
          email: existing.email,
          role: existing.role,
        },
        env.jwtSecret,
        { algorithm: 'HS256', expiresIn: '7d' }
      );

      // Both tokens work before reset
      const meBeforeModern = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${preResetModernToken}`);
      expect(meBeforeModern.status).toBe(200);

      const meBeforeLegacy = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${preResetLegacyToken}`);
      expect(meBeforeLegacy.status).toBe(200);

      // 3. Perform CLI password reset (advance timestamp slightly past iatMs)
      const resetTime = new Date(Date.now() + 25);
      await resetExistingAdminPassword({
        connect: vi.fn().mockResolvedValue(undefined),
        disconnect: vi.fn().mockResolvedValue(undefined),
        promptPassword: vi
          .fn<() => Promise<string>>()
          .mockResolvedValueOnce(newPassword)
          .mockResolvedValueOnce(newPassword),
        now: () => resetTime,
      });

      // 4. Both pre-reset tokens are now rejected with HTTP 401
      const meAfterModern = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${preResetModernToken}`);
      expect(meAfterModern.status).toBe(401);

      const meAfterLegacy = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${preResetLegacyToken}`);
      expect(meAfterLegacy.status).toBe(401);

      const doctorsAfterReset = await request(app)
        .get('/api/doctors')
        .set('Authorization', `Bearer ${preResetModernToken}`);
      expect(doctorsAfterReset.status).toBe(401);

      // 5. Old password is rejected
      const oldLoginAttempt = await request(app).post('/api/auth/login').send({
        email: TARGET_ADMIN_EMAIL,
        password: oldPassword,
      });
      expect(oldLoginAttempt.status).toBe(401);

      // 6. Wait past resetTime so newly signed token has iatMs > passwordChangedAt
      await new Promise((resolve) => setTimeout(resolve, 40));

      const loginAfter = await request(app).post('/api/auth/login').send({
        email: TARGET_ADMIN_EMAIL,
        password: newPassword,
      });
      expect(loginAfter.status).toBe(200);
      const postResetToken = loginAfter.body.data.token as string;

      // New token works on protected endpoints
      const meAfterNewLogin = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${postResetToken}`);
      expect(meAfterNewLogin.status).toBe(200);
      expect(meAfterNewLogin.body.data.email).toBe(TARGET_ADMIN_EMAIL);

      // 7. Existing RevokedToken logout mechanism still revokes the new token
      const logoutRes = await request(app)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${postResetToken}`);
      expect(logoutRes.status).toBe(200);

      const meAfterLogout = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${postResetToken}`);
      expect(meAfterLogout.status).toBe(401);
    });

    it('evaluates isTokenIssuedBeforePasswordChange accurately for edge cases', () => {
      const changedAt = new Date(1_700_000_000_500);
      expect(isTokenIssuedBeforePasswordChange({ iatMs: 1_700_000_000_499 }, changedAt)).toBe(true);
      expect(isTokenIssuedBeforePasswordChange({ iatMs: 1_700_000_000_500 }, changedAt)).toBe(false);
      expect(isTokenIssuedBeforePasswordChange({ iatMs: 1_700_000_000_501 }, changedAt)).toBe(false);
      expect(isTokenIssuedBeforePasswordChange({ iat: 1_700_000_000 }, changedAt)).toBe(true);
      expect(isTokenIssuedBeforePasswordChange({ iat: 1_700_000_001 }, changedAt)).toBe(false);
      expect(isTokenIssuedBeforePasswordChange({}, changedAt)).toBe(true);
      expect(isTokenIssuedBeforePasswordChange({ iat: 1_700_000_000 }, undefined)).toBe(false);
    });
  });
});
