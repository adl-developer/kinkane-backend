# Report server errors, traces and logs to Sentry

## What changed

The API now reports to Sentry (project `kinkane/kinkane-server`):

- **Errors**: any request that ends in a 500 is captured with its stack trace,
  route and trace, before the existing error handler answers the client.
  Expected 4xx errors (tagged with a `statusCode` below 500) are not reported.
- **Tracing**: incoming requests and outgoing calls (Postgres, Redis, HTTP) are
  traced. Every trace is kept in development; 10% in production.
- **Logs**: every line written through `logger` is also sent to Sentry Logs,
  after the existing scrubber has redacted tokens.

## How to turn it on

Set `SENTRY_DSN` (project settings → Client Keys). Unset, the SDK does nothing,
so local runs and tests are unaffected. Optionally set `SENTRY_RELEASE` to the
deployed commit SHA so issues show which deploy introduced them.

## Decisions

- Sentry starts in `src/instrument.ts`, imported on the first line of
  `server.ts`: it must patch `http`, `express`, `pg` and `ioredis` before they load.
- Request bodies are never sent (`dataCollection.httpBodies: []`). They carry
  addresses, one-time codes and post text: the same reason
  `LOG_REQUEST_PAYLOADS` is off in production.

## Left out

- Cron check-ins: every cron job catches and logs its own errors, so a monitor
  would only catch missed runs. Worth adding with error reporting in those jobs.
- Readable production stack traces: production runs compiled JS, so frames point
  at `dist/`. `node --enable-source-maps` or a source-map upload would fix that.
- `onix_ingester` is not instrumented yet.

## Verified

Unit tests pass and `tsc` is clean. The real `instrument` + `app` were booted
locally and a temporary throwing route was called. The error arrived in Sentry
as `KINKANE-SERVER-2` with an in-app frame at the throwing line. The route was
then removed.
