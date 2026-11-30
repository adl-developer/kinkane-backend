// Loaded first by server.ts: Sentry has to patch http, express, pg and ioredis
// before anything else requires them. Without SENTRY_DSN the SDK is a no-op.
import 'dotenv/config';
import * as Sentry from '@sentry/node';

const isProduction = process.env.NODE_ENV === 'production';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV ?? 'development',
  // Every trace locally so verifying is easy; a tenth in production to keep volume down.
  tracesSampleRate: isProduction ? 0.1 : 1.0,
  dataCollection: {
    // Bodies carry addresses, OTPs and post text; same reason LOG_REQUEST_PAYLOADS is off in production.
    httpBodies: [],
  },
});
