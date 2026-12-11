# Referral Analytics now shows the user's own figures (client brief)

**Audience:** the web and app teams that build the referral screen's **Analytics** tab.
**Status:** on branch `feat/referral-analytics-per-user` in `kinkane-backend`. It hasn't been
merged or deployed yet, and we'll confirm when it goes live. It needs no migration or new
configuration.

---

## What changed

`GET /api/v1/referrals/analytics` feeds the Analytics tab: Referrals Sent, Successful Signups,
Countries Reached and the Weekly Referrals chart.

- **Before:** every user saw the whole campaign's totals. A user who had sent nothing still saw
  "50 Referrals Sent", which was everyone's sends combined.
- **Now:** when the request carries the user's login token, the figures are **that user's own**.

The response shape is unchanged, so no code changes are needed beyond sending the token (see below).

## The one thing to check: send the login token

The endpoint uses **optional** auth:

| Request | What comes back |
|---|---|
| `Authorization: Bearer <access token>` | The signed-in user's own figures |
| No token, or an expired or invalid one | Campaign-wide totals, the same as before |

If your call doesn't send the token today, which is possible because the endpoint used to be
fully public, **users will keep seeing campaign-wide numbers**. Please confirm the Analytics tab
sends the same `Authorization` header as the other referral calls, such as `/referrals/me/stats`.

An expired token doesn't return a 401 here. It quietly falls back to campaign-wide figures, so
refresh the token as you would before any other authenticated call.

## What each figure means for a signed-in user

| Field | On screen | Meaning |
|---|---|---|
| `totals.sent` | Referrals Sent | Invites and shares (WhatsApp, SMS, copy link, email) this user sent |
| `totals.signups` | Successful Signups | People who signed up through this user's link |
| `totals.successful` | — | Those of them whose email is verified |
| `totals.countries` | Countries Reached | Countries reached by everyone in this user's referral chain, including friends of friends. This matches **Countries Reached** on `/referrals/me/stats` |
| `totals.continents` | — | Continents reached by the same chain |
| `totals.clicks` | — | Unique taps on this user's links |
| `totals.conversionRate` | — | `successful ÷ clicks`, as a percentage |
| `weekly[]` | Weekly Referrals chart | This user's sends and signups per week |
| `topReferrers` | Top referrers list | **Unchanged:** still the campaign-wide public leaderboard |

Week numbers are still counted from the campaign start, so "Wk 3" covers the same dates for every
user. A new user will see zero bars for the weeks before they joined, which is expected.

## Things that may look odd but are correct

- **Sent can be lower than Signups.** One shared link forwarded around a group chat counts as one
  send but can bring in many signups.
- **Numbers update immediately.** The per-user view isn't cached, so Referrals Sent goes up as
  soon as a share is recorded (`POST /referrals/shares`).
- **A user with no activity sees all zeros**, not an error.

## Admins

Campaign-wide figures for staff stay where they were, at
`GET /admin/console/referrals/analytics`. That endpoint hasn't changed.

---

The field-by-field contract is in the OpenAPI spec (`/docs`) under **Referrals**. If this
document and the spec disagree, the spec is correct, because it's generated from the running code.
