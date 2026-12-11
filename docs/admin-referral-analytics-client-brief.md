# Admin console: referral analytics and Travellers — client brief

**Audience:** whoever builds the admin console.
**Status:** merged to `main` in `kinkane-backend` ([PR 150](https://github.com/adl-developer/kinkane-backend/pull/150)).
It needs no migration or new configuration, so it goes live with the next deploy. We'll confirm when it does.

All paths are under `/admin/console`, not `/api/v1`. Both endpoints need the normal admin session
(`Authorization: Bearer <console token>`), like every other console screen. The field-by-field
contract is in the OpenAPI spec (`/docs`), under **Admin Console**. **If this document and the
spec disagree, the spec is correct**, because it's generated from the running code.

> **There are no UI designs for this.** Nothing in Figma covers an admin referrals screen. Lay it
> out however fits the rest of the console. [§4](#4-suggested-layout) has a suggestion, but it is
> only a suggestion.

---

## Checklist

- [ ] **New "Referrals" section** in the console sidebar.
- [ ] **Totals cards** from `GET /admin/console/referrals/analytics`. See [§1](#1-totals-weekly-referrals-and-cumulative-signups).
- [ ] **Weekly Referrals chart** (sent and signups per week), from the same call.
- [ ] **Cumulative Signups chart**, from the same call. Use the cumulative field that matches the
      card beside it. See [§1.3](#13-two-cumulative-lines-pick-the-one-that-matches-your-card).
- [ ] **All Travellers table**, paginated, searchable and sortable, from
      `GET /admin/console/referrals/travellers`. See [§2](#2-all-travellers).

---

## 1. Totals, Weekly Referrals and Cumulative Signups

One call returns everything for the top of the screen:

```
GET /admin/console/referrals/analytics

→ 200
{
  "totals": {
    "travellers": 530,
    "sent": 1247,
    "clicks": 1247,
    "signups": 412,
    "successful": 389,
    "conversionRate": 31.2,
    "countries": 14,
    "continents": 3
  },
  "weekly": [
    {
      "weekNumber": 1,
      "weekStart": "2026-06-22",
      "weekEnd": "2026-06-28",
      "sent": 190,
      "converted": 61,
      "successful": 57,
      "cumulative": 284,
      "cumulativeSuccessful": 268
    }
  ]
}
```

The response is not cached. A correction made on the server shows up the next time the screen loads.

### 1.1 The totals

| Field | Card label | What it counts |
|---|---|---|
| `sent` | **Total Referrals Sent** | Invites sent plus share-sheet opens. The server can't tell whether a WhatsApp or SMS share was actually sent, only that the share sheet was opened. |
| `successful` | **Total Successful Signups** | People who signed up through a referral link **and verified their email**. These are the signups that score points. |
| `countries` | **Total Countries Reached** | Distinct countries of everyone who signed up through a link. |
| `travellers` | **Travellers** | Everyone in the competition: anyone with a referral link, or who joined through one. It equals `total` on the Travellers table with no search. |
| `signups` | *(optional)* All signups | Everyone who signed up through a link, verified or not. |
| `clicks` | *(optional)* Link clicks | Unique link taps, bots excluded. |
| `conversionRate` | *(optional)* Conversion | `successful ÷ clicks`, as a percentage to one decimal. **Treat it as an upper bound**: some signups come from a code typed at signup, with no click behind them. |
| `continents` | *(optional)* Continents | Distinct continents of those countries. |

`countries` and `continents` only count signups whose country is known. A signup with no
resolvable country is still counted in the signup totals, but isn't counted as a country.

### 1.2 Weekly Referrals

`weekly` has **one entry per week of the campaign**, from week 1 through the current week. Weeks
run Monday to Sunday, UTC. **Every week is included, even a week with zero activity**, so plot
the array as it comes, without filling gaps. The array grows by one entry each week.

- **Label bars with `weekNumber`** ("Wk 3"), not with the array position. `weekStart` and `weekEnd`
  are there for a tooltip.
- `sent`: referrals sent that week.
- `converted`: signups that week, verified or not.
- `successful`: of that week's signups, the ones now verified. Always ≤ `converted`.

Week 1 can read low if the campaign started mid-week.

### 1.3 Two cumulative lines: pick the one that matches your card

| Field | Running total of | Last week's value equals |
|---|---|---|
| `cumulative` | all signups | `totals.signups` |
| `cumulativeSuccessful` | verified signups | `totals.successful` |

If the Cumulative Signups chart sits beside the **Total Successful Signups** card, use
`cumulativeSuccessful`. If you use `cumulative` there instead, the chart ends higher than the card
and looks wrong.

Both lines already include signups from before week 1, so the first point may not start at
zero. That is correct.

---

## 2. All Travellers

```
GET /admin/console/referrals/travellers?q=&sort=points&limit=20&offset=0

→ 200
{
  "travellers": [
    {
      "id": 42,
      "name": "Kwame Mensah",
      "username": "kwame",
      "email": "kwame@example.com",
      "countryCode": "GH",
      "city": "Accra",
      "joinedAt": "2026-07-03T09:12:44.000Z",
      "referredBy": { "id": 7, "name": "Ama Owusu" },
      "invitesSent": 12,
      "clicks": 30,
      "signups": 9,
      "successful": 8,
      "pending": 1,
      "countriesReached": 4,
      "points": 120
    }
  ],
  "total": 530
}
```

### 2.1 Who is a Traveller

Anyone who has a referral link (it's created the first time they open their invite screen in the
app), or anyone who joined through someone else's link. **People with no signups yet are
included on purpose.** They show who has opened their invite screen but hasn't brought anyone in.

### 2.2 Query parameters

| Parameter | Values | Notes |
|---|---|---|
| `q` | optional, up to 200 characters | Matches name, email or username, anywhere in the text. `%` and `_` are matched literally. |
| `sort` | `points` (default), `signups`, `recent` | `signups` ranks by **verified** signups. `recent` means newest account first. |
| `limit` | 1–100, default 20 | |
| `offset` | 0 or more, default 0 | |

Use `total` for the page count. It reflects the current search. Paging never repeats or skips a
row, even when two Travellers are tied.

### 2.3 Columns

| Field | Meaning |
|---|---|
| `name`, `username`, `email` | Full details. Unlike the public leaderboard, nothing is shortened here. `username` can be `null`. |
| `countryCode`, `city` | Where they signed up from. Either can be `null`. |
| `joinedAt` | When their account was created. |
| `referredBy` | Who brought them in. **`null` for someone who started their own branch.** |
| `invitesSent` | Invites and share-sheet opens they made. |
| `clicks` | Unique taps on their link. |
| `signups` | People who signed up with **their** link, verified or not. |
| `successful` | Of those, the ones who verified. |
| `pending` | `signups − successful`: signed up, not yet verified. |
| `countriesReached` | Countries reached across their **whole network**: their referrals, their referrals' referrals, and so on. |
| `points` | Their competition points. Voided points are not counted. |

`signups`, `successful` and `pending` count **direct** referrals only, while `countriesReached`
covers the whole network. That matches what each Traveller sees on their own invite screen in the
app, so the console and the app never disagree about a person.

---

## 3. Errors

| Response | Meaning | Suggested handling |
|---|---|---|
| `401 { "error": "Unauthorized" }` | No session, an expired one, or not an admin | Send to sign-in, as on every other console screen |
| `400 { "error": { "limit": [...] } }` | Travellers only: a bad query value, e.g. `limit=500` or an unknown `sort` | Shouldn't happen from the UI. Fall back to the defaults. |
| `503 { "error": "Admin console is not configured" }` | Server configuration problem | Show a generic error. Tell us. |
| `500` | Server error | Show a generic error with a retry |

---

## 4. Suggested layout

**There are no designs for this screen.** This is only a suggestion that uses everything above.
Adapt it freely to match the rest of the console.

1. **A row of cards:** Total Referrals Sent · Total Successful Signups · Total Countries Reached ·
   Travellers.
2. **Weekly Referrals:** a bar chart by `weekNumber`, with `sent` and `converted` (or `successful`)
   side by side.
3. **Cumulative Signups:** a line chart of `cumulativeSuccessful`, matching card 2.
4. **All Travellers:** a table with a search box, a sort dropdown (Points · Signups · Newest) and
   pagination. Suggested columns: Name · Email · Country · Referred by · Sent · Signups (with
   pending) · Countries reached · Points.

---

## 5. Not included

- **No CSV export** of Travellers. Ask if you need one.
- **No per-Traveller detail page or referral tree** in the console session.
- **No editing.** Voiding a referral or correcting someone's country stays on the separate
  token-guarded `/admin/referrals` tooling.
- **Postman:** the *Kinkane Admin Console* collection has a new **Referrals** folder with both
  requests.

---

## 6. Related change to the public app endpoint

`GET /api/v1/referrals/analytics`, used by the app's Analytics screen, gained the same two
weekly fields, `successful` and `cumulativeSuccessful`. The change only adds fields, so existing app
builds are unaffected. Its `cumulative` line now also includes signups from before week 1, so it
ends at the signups total instead of below it.
