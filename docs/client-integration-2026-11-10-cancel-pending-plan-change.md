# Client integration brief: cancelling a pending plan change, 10 Nov 2026

From now on, a subscriber who has a plan change waiting must cancel it
before they can change plan again. The server has a new endpoint for
cancelling a pending change, and it now refuses a second change while one is
waiting.

**Status:** backend PR 174 in `kinkane-backend` (branch
`feat/cancel-pending-plan-change`). Not merged or deployed yet. No database
migration.

**Updated 10 Nov 2026:** the founding price is now one billing period, once per
account. As a result, a plan change always moves to the standard price (see
"Background"). The founding change itself is covered in
`client-integration-2026-11-10-founding-once-renewal-reminders.md`. This brief
only covers how it affects plan changes.

> **Deploy order matters.** At the moment the app undoes a pending change by
> sending the current plan to `POST /change` again. Once this backend ships,
> that returns `409 PLAN_CHANGE_PENDING`. Ship the app and website change
> (calling `DELETE /change`) first, or at the same time. Otherwise users with
> a pending change can't withdraw it without cancelling their whole
> subscription.

---

## Background: how plan changes work

- **A change waits for the end of the paid period.** If a monthly subscriber
  switches to annual, they stay on monthly until their current period ends,
  then move to annual. There's no partial charge or credit.
- **Stripe bills the new plan automatically** at that renewal, using the saved
  card. The app doesn't need to do anything at the switch date.
- **The new plan is always at the standard price.** The founding price now
  covers one billing period (the first month or first year), once per account.
  A switch only takes effect at a renewal, which is after that period, so the
  founding price never carries over to the new plan. Show the standard price
  for the plan being switched to.
- **Cancelling a pending change doesn't extend the founding price.** A
  founding member who cancels their pending change stays on their current
  plan and pays the standard price from their next renewal, as they would
  have anyway.
- **App Store subscribers** can't change plan through these endpoints. They
  manage their subscription in Apple's settings, as before.

## What changes for the user

1. They choose a new plan. As before, `POST /change` needs their password, or
   a fresh sign-in for accounts that use Google or Apple sign-in.
2. The account screen shows the pending change, e.g. "Switching to Annual on
   1 Mar 2027", with a **Cancel this change** button.
3. While that change is pending, choosing any plan, including Free, is refused.
   The app tells them to cancel the pending change first.
4. **Cancel this change** withdraws it immediately. They stay on their current
   plan (at the standard price from their next renewal, if they were on the
   founding price) and can choose again. No password is needed, because it only puts back
   what they already had.
5. **Cancel subscription** is unchanged and still works at any time,
   including while a change is pending. It also removes the pending change.

## Checklist (app and website)

- [ ] Read `pendingPlan` and `currentPeriodEnd` from `GET /api/v1/user/subscription`. When `pendingPlan` is not null, show the pending change and its date (`currentPeriodEnd`), with a **Cancel this change** button.
- [ ] **Cancel this change** calls `DELETE /api/v1/user/subscription/change` (no body, no password). On 200, refresh the subscription or use the returned values.
- [ ] Handle `409 PLAN_CHANGE_PENDING` from `POST /change`: show the message and point the user to **Cancel this change**.
- [ ] Remove the "pick your current plan again" undo. It now returns `409 PLAN_CHANGE_PENDING`.
- [ ] Leave **Cancel subscription** (`POST /cancel`) as it is.

## `DELETE /api/v1/user/subscription/change`

Cancels the pending plan change. Needs `Authorization: Bearer <accessToken>`.
No request body.

200:

```json
{
  "currentPlan": "monthly",
  "pendingPlan": null,
  "effectiveAt": "2027-03-01T00:00:00.000Z",
  "tier": "plus",
  "status": "active"
}
```

`effectiveAt` is when the current plan next renews.

Errors:

| Status | `code` | Meaning | What to do |
|---|---|---|---|
| 409 | `NO_PENDING_CHANGE` | Nothing is pending. | Refresh the subscription and hide the button. |
| 409 | `NO_PAID_SUBSCRIPTION` | The subscription has ended. | Refresh the subscription. |
| 409 | `MANAGED_BY_APPLE` | App Store subscriber. | Send them to Apple using `manageUrl` in the response. |
| 404 | none | No subscription. | Refresh. |
| 401 | none | Not signed in. | Usual sign-in handling. |

## New error on `POST /api/v1/user/subscription/change`

Returned for every target plan, including `free`, while a change is pending:

```json
{
  "error": "Cancel your pending switch to annual before changing plans again",
  "code": "PLAN_CHANGE_PENDING",
  "pendingPlan": "annual",
  "effectiveAt": "2027-03-01T00:00:00.000Z"
}
```

`pendingPlan` and `effectiveAt` describe the change that's already waiting, so
the app can word its own message (e.g. "You're already switching to Annual on
1 Mar. Cancel that change first.").

Everything else about `POST /change` (request body, password or fresh
sign-in, other errors) is unchanged.

## Questions

Contact the backend team. The full API reference is in the server's OpenAPI
docs under **Billing**.
