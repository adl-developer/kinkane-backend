import express, { Request, Response, NextFunction } from 'express';
import * as Sentry from '@sentry/node';
import helmet from 'helmet';
import cors from 'cors';
import { createBullBoard } from '@bull-board/api';
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { ExpressAdapter } from '@bull-board/express';
import { logger } from './lib/logger';
import { requestLogger } from './middleware/request-logger.middleware';
import { appleNotificationLimiter } from './middleware/rate-limit.middleware';
import { emailQueue } from './lib/email-queue';
import { pushQueue } from './lib/push-queue';
import { fulfilmentQueue } from './lib/fulfilment-queue';
import { config } from './config';
import apiRoutes from './routes';
import gardnersDropshipRoutes from './routes/gardners-dropship.routes';
import referralRedirectRoutes from './routes/referral-redirect.routes';
import appLinkRedirectRoutes from './routes/app-link-redirect.routes';
import adminReferralsRoutes from './routes/admin-referrals.routes';
import adminShortLinksRoutes from './routes/admin-short-links.routes';
import shortLinkRedirectRoutes from './routes/short-link-redirect.routes';
import adminConsoleRoutes from './routes/admin';
import { referralsController } from './controllers/referrals.controller';
import { wrap } from './lib/route-helpers';
import {
  webhookRouter as stripeWebhookRouter,
  appleNotificationRouter,
} from './routes/subscriptions.routes';
import docsRoutes from './routes/docs.routes';

const app = express();

// Two proxy hops, not one: Render fronts every service with its own Cloudflare,
// so an inbound request passes Cloudflare *and* Render's load balancer before it
// reaches us, and x-forwarded-for arrives carrying both. Peeling only one hop
// left req.ip holding Cloudflare's edge address rather than the client's —
// verified live, where a request from 154.163.165.154 surfaced as 104.23.211.165.
//
// That is not cosmetic: the anonymous rate-limit key falls back to req.ip, so a
// single edge address became one shared bucket for every unauthenticated user
// routed through that PoP, and one noisy client could exhaust the signup and
// login limits for everyone behind it.
//
// A count rather than cf-connecting-ip because this must stay correct if Render
// ever drops Cloudflare; if the chain gains a hop, this number is what changes.
app.set('trust proxy', 2);

app.use(helmet());
// In development, accept any origin so local clients (Expo, LAN devices,
// alternate ports) can call the API without APP_URL churn.
app.use(cors({
  origin: config.nodeEnv === 'development' ? '*' : [config.appUrl],
  credentials: true,
  exposedHeaders: ['X-New-Access-Token'],
}));

// ── Stripe webhook ────────────────────────────────────────────────────────────
// Mounted before express.json on purpose: Stripe signs the exact bytes it sends,
// so the signature can only be verified against an unparsed body. The route's
// own express.raw parser handles it. Unauthenticated by design — the signature
// is the authentication — and outside the API rate limiter, since Stripe's
// delivery volume is not abuse.
app.use('/api/v1/user/subscription/webhook', stripeWebhookRouter);

// ── App Store Server Notifications ───────────────────────────────────────────
// Apple's counterpart of the Stripe webhook. Needs its own, larger JSON limit
// (a signed notification carries three certificates and two nested JWS
// blobs, well past the 50kb API default) and its own per-IP limit rather than
// the API's, which is sized for app users.
app.use(
  '/api/v1/user/subscription/apple/notifications',
  appleNotificationLimiter,
  express.json({ limit: '256kb' }),
  appleNotificationRouter,
);

app.use(express.json({ limit: '50kb' }));
app.use(express.urlencoded({ extended: false, limit: '50kb' }));

// One line per request (method, path, status, duration) plus a per-request id
// threaded into every downstream log line. Mounted here — after body parsing,
// before any route — so it wraps the whole request lifecycle. Note the Stripe
// webhook above is intentionally left out: it runs before this and keeps its
// own raw-body handling.
app.use(requestLogger);

// ── Bull Board ────────────────────────────────────────────────────────────────
// Visual dashboard for monitoring email/push job queues — view pending, active,
// completed and failed jobs at /admin/queues.
// Protected by a static bearer token (ADMIN_TOKEN env var).
function requireAdminToken(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ') || header.slice(7) !== config.adminToken) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  next();
}

const bullBoardAdapter = new ExpressAdapter();
bullBoardAdapter.setBasePath('/admin/queues');
createBullBoard({
  // Fulfilment is here for a different reason than the other two: a failed job
  // on this queue is a paid order that never reached the supplier, and this
  // dashboard is where an operator will go to find and retry it.
  queues: [
    new BullMQAdapter(emailQueue),
    new BullMQAdapter(pushQueue),
    new BullMQAdapter(fulfilmentQueue),
  ],
  serverAdapter: bullBoardAdapter,
});
app.use('/admin/queues', requireAdminToken, bullBoardAdapter.getRouter());

// ── Gardners dropship (I12 Home Delivery) ─────────────────────────────────────
// Admin-only surface for submitting/polling wholesale fulfillment orders —
// not part of the customer-facing checkout flow yet, so it isn't versioned
// under /api/v1. Protected by the same static bearer token as Bull Board.
app.use('/admin/gardners/dropship', requireAdminToken, gardnersDropshipRoutes);

// ── Admin console ─────────────────────────────────────────────────────────────
// The staffed console: dashboard, orders, customers, reports, settings. Guarded
// by a per-person session (see middleware/admin-auth), NOT the static token the
// machine-facing surfaces above use — these endpoints can blacklist a customer
// and export the customer list.
app.use('/admin/console', adminConsoleRoutes);

// ── Referral competition admin ────────────────────────────────────────────────
// The map, the standings, and the corrections. Same static bearer token as the
// surfaces above.
app.use('/admin/referrals', requireAdminToken, adminReferralsRoutes);
app.patch('/admin/users/:id/country', requireAdminToken, wrap(referralsController.adminSetCountry));

// ── Short links admin ─────────────────────────────────────────────────────────
// Look up a link from a post and block it everywhere it appears.
app.use('/admin/short-links', requireAdminToken, adminShortLinksRoutes);

// ── Referral links ────────────────────────────────────────────────────────────
// Mounted at the root, above /api, because /r/CODE/name is a link a person sends
// over WhatsApp — putting /api/v1 in the middle of it would be absurd. Also the
// path registered as the universal/app link, so an installed app opens straight
// through with the code.
app.use('/r', referralRedirectRoutes);

// ── Short links ───────────────────────────────────────────────────────────────
// Web addresses in posts, comments and notes are shown as short links and
// followed through here, so a tap is counted and a blocked link stops working.
// /s is the current form: www.kinkane.app/s/CODE, which the web host forwards
// here (SHORT_LINK_URL). /l is the form links were first shown in, kept so any
// already shared keep working. At the root for the same reason as /r, and
// outside /redirect so the app never claims a link that leaves Kinkané.
app.use('/s', shortLinkRedirectRoutes);
app.use('/l', shortLinkRedirectRoutes);

// ── App links ─────────────────────────────────────────────────────────────────
// Every link meant to open the mobile app is sent under /redirect, so the
// association files register one pattern. A tap that opens the app never gets
// here; a browser does, and is forwarded to the same path without the prefix.
// Referral links go to the referral handler first so the click is counted.
app.use('/redirect/r', referralRedirectRoutes);
app.use('/redirect', appLinkRedirectRoutes);

// ── API documentation ─────────────────────────────────────────────────────────
// Interactive OpenAPI reference at /docs, behind a password (SWAGGER_PASSWORD).
//
// Mounted only when that password is set. That is the security control rather
// than an optimisation: this page executes real requests against the database
// this process is configured with, so a deployment that never chose a password
// should not publish a browsable, executable map of the entire API. Unset means
// /docs simply 404s along with everything else.
//
// Outside the /api rate limiter by design — a docs page loads dozens of static
// assets and would exhaust an API budget on its own.
if (config.swagger.enabled) {
  app.use('/docs', docsRoutes);
  logger.info('API documentation mounted at /docs');
} else {
  logger.info('SWAGGER_PASSWORD not set — API documentation is disabled');
}

app.use('/api', apiRoutes);

app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: 'Not found' });
});

// Reports 5xx errors to Sentry, then hands them on to the handler below.
// Tagged 4xx errors are skipped: they are expected client mistakes.
Sentry.setupExpressErrorHandler(app);

// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: Error, req: Request, res: Response, _next: NextFunction) => {
  // body-parser throws a SyntaxError with a `body` property when the request
  // body is not valid JSON — this is a client mistake, not a server fault.
  if (err instanceof SyntaxError && 'body' in err) {
    logger.warn('Malformed JSON in request body', { error: err.message });
    res.status(400).json({ error: 'Request body contains invalid JSON' });
    return;
  }

  // An error a service deliberately tagged with a `statusCode` carries a
  // client-safe message (the same convention the auth middleware honours).
  // 4xx tagged errors always surface — that is how an expected "you already
  // have this in your cart" reaches the client rather than being masked as
  // a bare 500.
  //
  // 5xx tagged errors surface ONLY when `code` is also set. That extra
  // gate is what separates a curated failure like PARCEL_TOO_HEAVY from a
  // stray `throw Object.assign(stripeErr, { statusCode: 503 })` — without
  // it, the raw underlying error text (request ids, endpoint fragments)
  // would leak into a client-visible response. Anything else — untagged,
  // or 5xx-with-no-code — falls through to the generic 500 below.
  const tagged = err as Error & {
    statusCode?: number;
    code?: string;
    details?: Record<string, unknown>;
  };
  if (tagged.statusCode && tagged.statusCode < 500) {
    res.status(tagged.statusCode).json({
      error: tagged.message,
      ...(tagged.code && { code: tagged.code }),
      ...(tagged.details ?? {}),
    });
    return;
  }
  if (tagged.statusCode && tagged.statusCode >= 500 && tagged.code) {
    logger.warn('Service error surfaced by global handler', {
      statusCode: tagged.statusCode,
      code: tagged.code,
      message: tagged.message,
      requestId: req.requestId,
    });
    res.status(tagged.statusCode).json({
      error: tagged.message,
      code: tagged.code,
      ...(tagged.details ?? {}),
    });
    return;
  }

  logger.error('Unhandled express error', { error: err.message, stack: err.stack });
  res.status(500).json({ error: 'Internal server error' });
});

export default app;
