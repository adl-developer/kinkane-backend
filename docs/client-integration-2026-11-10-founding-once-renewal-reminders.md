# Client integration brief: founding price once, renewal reminders, 10 Nov 2026

The Founding Member discount is now **one billing period** (the first month,
or the first year on annual), and each account can use it **once**, on the
website and iPhone together. Website subscribers also get an email a week
before every renewal.

**Status:** on branch `feat/cancel-pending-plan-change` in `kinkane-backend`.
Not merged or deployed yet. Needs migration `0093`.

---

## What the app sees

The endpoints and response shapes are unchanged. Only the values change:

- **`GET /user/subscription/plans`** and **`GET /user/subscription`:**
  `foundingOfferActive` is `false` and `foundingOfferEndsAt` is `null` once
  the account has paid a founding period, even if it is still inside its first
  3 months. `amountCents` is then the standard price.
- **`POST /user/subscription/apple/offer`:** returns `{ "offer": null }` once
  the founding period is used. Buy at the standard price.
- **After a plan switch,** the new plan is always billed at the standard price.

## Checklist (app and website)

- [ ] Founding copy: say the price is "for your first month" (or "first year"), not "for your first 3 months".
- [ ] Show the founding badge or strike-through price only when `foundingOfferActive` is `true`. Don't work it out from the sign-up date.
- [ ] No client work is needed for the reminder emails. They link to `/account/subscription`, so make sure that route opens the subscription screen.

## Outside the app

- **App Store Connect:** take the 2-month and 3-month monthly founding offers
  (`founding_monthly_2m`, `founding_monthly_3m`) off sale. The server now only
  hands out `founding_monthly_1m` and `founding_annual_1y`.
