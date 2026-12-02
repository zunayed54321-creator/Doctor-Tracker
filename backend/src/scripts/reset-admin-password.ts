import bcrypt from 'bcryptjs';
import { EventEmitter } from 'events';
import '../config/env';
import { connectDatabase, disconnectDatabase } from '../config/db';
import { sanitizeErrorMessage } from '../middleware/error.middleware';
import { Admin } from '../models/admin.model';
import { BCRYPT_SALT_ROUNDS } from '../services/auth.service';
import type { UserRole } from '../types';

export const TARGET_ADMIN_EMAIL = 'zunayed54321@gmail.com';
export const MIN_ADMIN_PASSWORD_LENGTH = 12;
export const MAX_ADMIN_PASSWORD_LENGTH = 128;

export interface HiddenPromptInput extends EventEmitter {
  isTTY?: boolean;
  isRaw?: boolean;
  setRawMode?: (mode: boolean) => void;
  setEncoding?: (encoding: BufferEncoding) => void;
  resume?: () => void;
  pause?: () => void;
}

export interface HiddenPromptOutput {
  write: (chunk: string) => unknown;
}

export interface ResetAdminPasswordResult {
  adminId: string;
  email: string;
  name: string;
  role: UserRole;
  passwordChangedAt: Date;
}

export interface ResetAdminPasswordOptions {
  targetEmail?: string;
  promptPassword?: (promptLabel: string) => Promise<string>;
  connect?: () => Promise<unknown>;
  disconnect?: () => Promise<void>;
  now?: () => Date;
}

export function normalizeAdminEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateNewAdminPassword(
  password: string,
  confirmation: string
): void {
  if (!password) {
    throw new Error('New password cannot be empty.');
  }

  if (password.length < MIN_ADMIN_PASSWORD_LENGTH) {
    throw new Error(
      `New password must be at least ${MIN_ADMIN_PASSWORD_LENGTH} characters long.`
    );
  }

  if (password.length > MAX_ADMIN_PASSWORD_LENGTH) {
    throw new Error(
      `New password must be at most ${MAX_ADMIN_PASSWORD_LENGTH} characters long.`
    );
  }

  if (!password.trim()) {
    throw new Error('New password cannot consist only of whitespace.');
  }

  if (/[\x00-\x1f\x7f]/.test(password)) {
    throw new Error('New password cannot contain control characters.');
  }

  if (/^(.)\1+$/.test(password)) {
    throw new Error(
      'New password is too weak and cannot consist of a single repeated character.'
    );
  }

  if (password !== confirmation) {
    throw new Error('Password confirmation does not match.');
  }
}

/**
 * Prompts for a secret on an interactive terminal without echoing any characters.
 * Switches stdin into raw mode so keystrokes are captured silently in memory.
 */
export function promptHiddenPassword(
  promptLabel: string,
  input: HiddenPromptInput = process.stdin,
  output: HiddenPromptOutput = process.stdout
): Promise<string> {
  if (!input.isTTY || typeof input.setRawMode !== 'function') {
    return Promise.reject(
      new Error(
        'Interactive TTY terminal is required for hidden password entry. Aborting safely.'
      )
    );
  }

  return new Promise<string>((resolve, reject) => {
    const previousRawMode = Boolean(input.isRaw);
    const chars: string[] = [];

    const cleanup = () => {
      input.removeListener('data', onData);
      if (typeof input.setRawMode === 'function') {
        input.setRawMode(previousRawMode);
      }
      if (typeof input.pause === 'function') {
        input.pause();
      }
    };

    const onData = (chunk: Buffer | string) => {
      const text = typeof chunk === 'string' ? chunk : chunk.toString('utf8');

      for (const ch of text) {
        if (ch === '\u0003') {
          cleanup();
          output.write('\n');
          reject(new Error('Password reset cancelled by user.'));
          return;
        }

        if (ch === '\r' || ch === '\n' || ch === '\u0004') {
          cleanup();
          output.write('\n');
          resolve(chars.join(''));
          return;
        }

        if (ch === '\u007f' || ch === '\b') {
          if (chars.length > 0) {
            chars.pop();
          }
          continue;
        }

        chars.push(ch);
      }
    };

    output.write(promptLabel);
    if (typeof input.setEncoding === 'function') {
      input.setEncoding('utf8');
    }
    input.setRawMode!(true);
    if (typeof input.resume === 'function') {
      input.resume();
    }
    input.on('data', onData);
  });
}

export async function resetExistingAdminPassword(
  options: ResetAdminPasswordOptions = {}
): Promise<ResetAdminPasswordResult> {
  const normalizedEmail = normalizeAdminEmail(
    options.targetEmail ?? TARGET_ADMIN_EMAIL
  );
  const promptPassword = options.promptPassword ?? promptHiddenPassword;
  const connect = options.connect ?? (() => connectDatabase());
  const disconnect = options.disconnect ?? disconnectDatabase;
  const now = options.now ?? (() => new Date());

  await connect();

  try {
    const matchingAdmins = await Admin.find({ email: normalizedEmail });

    if (matchingAdmins.length === 0) {
      throw new Error(
        `No existing admin account found for ${normalizedEmail}. Aborting without creating any account.`
      );
    }

    if (matchingAdmins.length > 1) {
      throw new Error(
        `Multiple admin accounts (${matchingAdmins.length}) matched ${normalizedEmail}. Aborting safely.`
      );
    }

    const existingAdmin = matchingAdmins[0];
    const existingId = String(existingAdmin._id);
    const existingName = existingAdmin.name;
    const existingEmail = existingAdmin.email;
    const existingRole = existingAdmin.role;

    const newPassword = await promptPassword(
      `Enter new password for ${existingEmail} (${MIN_ADMIN_PASSWORD_LENGTH}-${MAX_ADMIN_PASSWORD_LENGTH} chars): `
    );
    const confirmPassword = await promptPassword('Confirm new password: ');

    validateNewAdminPassword(newPassword, confirmPassword);

    const passwordHash = await bcrypt.hash(newPassword, BCRYPT_SALT_ROUNDS);
    const passwordChangedAt = now();

    const updatedAdmin = await Admin.findOneAndUpdate(
      { _id: existingAdmin._id, email: existingEmail },
      {
        $set: {
          passwordHash,
          passwordChangedAt,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedAdmin) {
      throw new Error(
        'Failed to update existing admin password: target document was not modified.'
      );
    }

    if (
      String(updatedAdmin._id) !== existingId ||
      updatedAdmin.name !== existingName ||
      updatedAdmin.email !== existingEmail ||
      updatedAdmin.role !== existingRole
    ) {
      throw new Error(
        'Unexpected identity field drift detected after admin password update.'
      );
    }

    if (!updatedAdmin.passwordChangedAt) {
      throw new Error('Failed to persist passwordChangedAt timestamp.');
    }

    return {
      adminId: updatedAdmin.id,
      email: updatedAdmin.email,
      name: updatedAdmin.name,
      role: updatedAdmin.role,
      passwordChangedAt: updatedAdmin.passwordChangedAt,
    };
  } finally {
    await disconnect();
  }
}

async function runCli(): Promise<void> {
  try {
    const result = await resetExistingAdminPassword();
    console.info(
      `Password updated successfully for existing admin ${result.email} (id: ${result.adminId}). All previously issued JWT sessions have been invalidated.`
    );
    process.exitCode = 0;
  } catch (error) {
    const rawMessage = error instanceof Error ? error.message : String(error);
    console.error(
      'Admin password reset failed:',
      sanitizeErrorMessage(rawMessage)
    );
    process.exitCode = 1;
  }
}

if (require.main === module) {
  void runCli();
}
