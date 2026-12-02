import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { DATABASE_NAME } from '../config/db';
import { sendSuccess } from '../utils/apiResponse';

const DB_STATES: Record<number, string> = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

export function getHealth(_req: Request, res: Response): void {
  const dbReadyState = mongoose.connection.readyState;
  const dbStatus = DB_STATES[dbReadyState] ?? 'unknown';
  const isHealthy = dbReadyState === 1;

  sendSuccess(res, {
    statusCode: isHealthy ? 200 : 503,
    message: isHealthy ? 'Service is healthy' : 'Database connection is unavailable',
    data: {
      status: isHealthy ? 'ok' : 'degraded',
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
      database: dbStatus,
      databaseName: isHealthy ? mongoose.connection.name : DATABASE_NAME,
    },
  });
}
