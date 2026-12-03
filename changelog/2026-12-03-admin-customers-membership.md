# Admin Customers: see who is on Trial, Plus or Free

## What changed
The admin Customers list (`GET /admin/console/customers`) now returns `membership` for each customer. The value is `trial`, `plus` or `free`. The CSV export has a matching **Membership** column before Orders, labelled Trial / Plus Plan / Free Plan.

## Why
Operators had no way to see from the Customers screen who was paying, who was still on a trial, and who was on the free plan.

## How it is worked out
It is read from the customer's current `user_subscriptions` row by a subquery on the existing page query:

- **Trial**: `status = 'trialing'` and the trial end date has not passed yet.
- **Plus**: `tier = 'plus'` and the status is not `expired` or `incomplete`. This is the same rule the app uses to grant Plus (`entitlementsService`), so the console never disagrees with what the customer actually has. `past_due` (a renewal being retried) and a cancellation that takes effect at period end both count as Plus.
- **Free**: everything else.

Non-obvious decisions:
- **A lapsed trial reads as Free right away.** The row is only switched from `trialing` to `expired` by an hourly cron, or when the user next opens the app. Without the date check, a trial that ended an hour ago would still show as Trial.
- **Except where the app would never expire it.** The expiry step skips a trialing row that already has Stripe or Apple billing attached (a payment webhook was lost or arrived out of order), and a trialing row with no end date. Those users keep Plus in the app, so the console shows Plus Plan and Trial respectively rather than Free.
- **Customers with no subscription row read as Free** rather than null, so the column always holds one of the three values.

## Out of scope
- Filtering the list by membership.
- Membership counts on the stat cards.
- The console UI column itself. The client team has been given a brief.

## Verification
- Integration test (`admin-customer-totals.integration.test.ts`) against a scratch Postgres, with one customer for each case: active trial, lapsed-but-unflipped trial, paid, past_due, incomplete, expired, cancelled, no subscription row, a paid user still marked trialing, and a trial with no end date. A second test drives the CSV export and checks Membership sits before Orders with the right labels.
- Typecheck and the full unit suite pass.
