import mongoose from 'mongoose';
import { env } from './env';

export async function connectDatabase(uriOverride?: string): Promise<typeof mongoose> {
  const uri = uriOverride || env.mongodbUri;

  if (!uri) {
    throw new Error(
      'MONGODB_URI is not configured. Please provide a valid MongoDB connection string in .env.'
    );
  }

  mongoose.set('strictQuery', true);

  mongoose.connection.on('error', (err) => {
    console.error('MongoDB connection error:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    if (env.nodeEnv !== 'test') {
      console.warn('MongoDB disconnected.');
    }
  });

  const connection = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
    maxPoolSize: 10,
  });

  if (env.nodeEnv !== 'test') {
    console.info(`MongoDB connected: ${connection.connection.host}/${connection.connection.name}`);
  }

  return connection;
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
