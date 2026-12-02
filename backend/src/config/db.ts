import mongoose from 'mongoose';
import { env } from './env';

export const DATABASE_NAME = 'doctor_tracker';

let connectionListenersRegistered = false;

export function sanitizeMongoErrorMessage(message: string): string {
  return message.replace(
    /(mongodb(?:\+srv)?:\/\/)([^/\s@]+)@/gi,
    '$1<redacted>@'
  );
}

function registerConnectionListeners(): void {
  if (connectionListenersRegistered) {
    return;
  }

  connectionListenersRegistered = true;

  mongoose.connection.on('error', (err) => {
    const safeMessage = sanitizeMongoErrorMessage(
      err instanceof Error ? err.message : String(err)
    );
    console.error('MongoDB connection error:', safeMessage);
  });

  mongoose.connection.on('disconnected', () => {
    if (env.nodeEnv !== 'test') {
      console.warn('MongoDB disconnected.');
    }
  });
}

export async function connectDatabase(uriOverride?: string): Promise<typeof mongoose> {
  const uri = uriOverride || env.mongodbUri;

  if (!uri) {
    throw new Error(
      'MONGODB_URI is not configured. Please provide a valid MongoDB Atlas connection string in backend/.env.'
    );
  }

  mongoose.set('strictQuery', true);
  registerConnectionListeners();

  try {
    const connection = await mongoose.connect(uri, {
      dbName: DATABASE_NAME,
      serverSelectionTimeoutMS: 10000,
      maxPoolSize: 10,
    });

    if (env.nodeEnv !== 'test') {
      console.info(
        `MongoDB connected successfully (database: ${connection.connection.name}, host: ${connection.connection.host})`
      );
    }

    return connection;
  } catch (error) {
    const safeMessage = sanitizeMongoErrorMessage(
      error instanceof Error ? error.message : String(error)
    );
    throw new Error(`MongoDB connection failed: ${safeMessage}`);
  }
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
