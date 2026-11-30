# Alert on dropped emails and stay under Resend's send rate

## What changed

- An email that fails all of its retries now raises a Sentry issue, tagged with
  the email type (`email_job`) and Resend's error name (`resend_error`, e.g.
  `rate_limit_exceeded`, `daily_quota_exceeded`, `monthly_quota_exceeded`).
  Issues are grouped by those two values, so a quota hit is one issue with a
  count, not one per recipient.
- The email worker now sends at most 2 emails per second across all workers,
  matching Resend's default API limit.

## Why

Before this, a Resend rejection was retried 3 times within about 6 seconds and
then only logged. Nobody was told, and with 5 emails sending at once a burst
(a newsletter) could exceed Resend's 2/second limit and drop emails.

## Decisions

- Only the final attempt is reported; earlier ones are still retried.
- The 2/second figure is Resend's default. If the plan's limit is raised, raise
  the worker's `limiter` too.

## Left out

- A Sentry alert rule: Sentry's default "new issue" emails cover a first quota
  hit. A rule on the `resend_error` tag can be added in Sentry if wanted.

## Verified

New unit test covers: retried attempts are not reported; the final failure is
reported with the Resend error name as tag and fingerprint. Full suite and
`tsc` pass.
