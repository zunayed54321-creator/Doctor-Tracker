import http from 'http';
import { app } from './app';
import { connectDatabase, disconnectDatabase } from './config/db';
import { env } from './config/env';
import { seedAdminFromEnvIfConfigured } from './services/auth.service';

let server: http.Server | undefined;

async function startServer(): Promise<void> {
  try {
    await connectDatabase();
    await seedAdminFromEnvIfConfigured();

    server = app.listen(env.port, () => {
      console.info(
        `Doctor Tracker API listening on port ${env.port} in ${env.nodeEnv} mode`
      );
    });
  } catch (error) {
    console.error(
      'Failed to start server:',
      error instanceof Error ? error.message : String(error)
    );
    process.exit(1);
  }
}

async function gracefulShutdown(signal: string): Promise<void> {
  console.info(`Received ${signal}. Shutting down gracefully...`);

  if (server) {
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  } else {
    await disconnectDatabase();
    process.exit(0);
  }
}

process.on('SIGINT', () => {
  void gracefulShutdown('SIGINT');
});

process.on('SIGTERM', () => {
  void gracefulShutdown('SIGTERM');
});

process.on('unhandledRejection', (reason) => {
  console.error(
    'Unhandled Promise Rejection:',
    reason instanceof Error ? reason.message : String(reason)
  );
  void gracefulShutdown('unhandledRejection');
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error.message);
  process.exit(1);
});

void startServer();
