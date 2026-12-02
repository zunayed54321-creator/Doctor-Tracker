import http from 'http';
import { app } from './app';
import {
  connectDatabase,
  disconnectDatabase,
  sanitizeMongoErrorMessage,
} from './config/db';
import { env } from './config/env';
import { seedAdminFromEnvIfConfigured } from './services/auth.service';

let server: http.Server | undefined;
let isShuttingDown = false;

async function startServer(): Promise<void> {
  try {
    await connectDatabase();
    await seedAdminFromEnvIfConfigured();

    server = app.listen(env.port, () => {
      console.info(
        `Doctor Tracker API listening on port ${env.port} in ${env.nodeEnv} mode`
      );
    });

    server.on('error', (error: NodeJS.ErrnoException) => {
      console.error('HTTP server error:', sanitizeMongoErrorMessage(error.message));
      void gracefulShutdown('serverError', 1);
    });
  } catch (error) {
    const rawMessage = error instanceof Error ? error.message : String(error);
    console.error('Failed to start server:', sanitizeMongoErrorMessage(rawMessage));
    await disconnectDatabase().catch(() => undefined);
    process.exit(1);
  }
}

async function gracefulShutdown(signal: string, exitCode = 0): Promise<void> {
  if (isShuttingDown) {
    return;
  }
  isShuttingDown = true;

  console.info(`Received ${signal}. Shutting down gracefully...`);

  const forceExitTimer = setTimeout(() => {
    console.error('Graceful shutdown timed out. Forcing exit.');
    process.exit(1);
  }, 10000);
  forceExitTimer.unref();

  try {
    if (server && server.listening) {
      await new Promise<void>((resolve, reject) => {
        server!.close((err) => {
          if (err) {
            reject(err);
            return;
          }
          resolve();
        });
      });
    }

    await disconnectDatabase();
    console.info('Server and MongoDB connection closed cleanly.');
    process.exit(exitCode);
  } catch (error) {
    const rawMessage = error instanceof Error ? error.message : String(error);
    console.error('Error during graceful shutdown:', sanitizeMongoErrorMessage(rawMessage));
    process.exit(1);
  }
}

process.on('SIGINT', () => {
  void gracefulShutdown('SIGINT', 0);
});

process.on('SIGTERM', () => {
  void gracefulShutdown('SIGTERM', 0);
});

process.on('unhandledRejection', (reason) => {
  const rawMessage = reason instanceof Error ? reason.message : String(reason);
  console.error('Unhandled Promise Rejection:', sanitizeMongoErrorMessage(rawMessage));
  void gracefulShutdown('unhandledRejection', 1);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', sanitizeMongoErrorMessage(error.message));
  void gracefulShutdown('uncaughtException', 1);
});

void startServer();
