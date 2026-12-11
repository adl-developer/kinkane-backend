# Admin console: referral tile drill-downs (client brief)

**Audience:** whoever builds the admin console Referrals screen.
**Status:** pushed on `feat/admin-referral-drilldowns` in `kinkane-backend`, built on top of
`fix/referral-sent-floor`. Both need merging and deploying before this goes live. No migration and no new config.
We'll confirm when it's live.
All paths are under `/admin/console` and use the normal admin Bearer token. The field-by-field
contract is in `/docs` under **Admin Console**. If this page and the spec disagree, the spec is right.

## What changes on the screen

The four tiles become tabs for the table under the charts. Clicking a tile swaps the table.
**Travellers is selected by default**, because the current table is the Travellers table.

| Tile | Number from `GET /referrals/analytics` | Table when selected |
|---|---|---|
| Total Referrals Sent | `totals.sent` | `GET /referrals/list` (new): one row per referral |
| Total Successful Signups | `totals.successful` | `GET /customers?referred=successful`: same rows and columns as the Customers tab |
| Total Countries Reached | `totals.countries` (sub-line: `totals.continents` continents) | `GET /referrals/countries` (new): countries on the left, continents on the right |
| Travellers *(default)* | `totals.travellers` | `GET /referrals/travellers` (unchanged) |

Each table's `total` (or list length) equals the number on its tile.

## 1. Total Referrals Sent → `GET /admin/console/referrals/list`

Query: `q` (searches the sender's and receiver's name, email and username), `limit` (1–100, default 20), `offset`.

```json
{
  "referrals": [
    {
      "id": 311,
      "signedUpAt": "2026-11-20T09:14:00Z",
      "verified": true,
      "sender":   { "id": 7,  "name": "Ama Owusu",     "username": "ama",    "email": "…", "countryCode": "GH", "country": "Ghana" },
      "receiver": { "id": 42, "name": "Claire Martin", "username": "claire", "email": "…", "countryCode": "FR", "country": "France" }
    }
  ],
  "total": 102
}
```

Columns: **Sender · Sender country · Receiver · Receiver country · Signed up** (`signedUpAt`).
Optionally show a "Pending" badge when `verified` is false.
Newest first. `country` can be null when we couldn't place the person. Show "Unknown".

Each row is a referral that brought someone in. A share that nobody acted on has no receiver,
so it can't be a row. The tile reads the higher of recorded shares and signups, so the tile
and `total` match as long as signups outnumber recorded shares, which is true today.

## 2. Total Successful Signups → `GET /admin/console/customers?referred=successful`

This is the existing Customers endpoint with one new filter, so you can reuse the Customers
table component as it is. `total` equals the tile. `q` and paging work as usual. `stats` still
describes the whole customer base, so don't show the Customers cards here. CSV export accepts the
same filter: `/customers/export?referred=successful`.

## 3. Total Countries Reached → `GET /admin/console/referrals/countries`

```json
{
  "countries":  [ { "code": "GH", "name": "Ghana", "continent": "Africa", "signups": 40 } ],
  "continents": [ { "name": "Africa", "countries": 6, "signups": 70 } ]
}
```

Two columns: **countries on the left, continents on the right**. Use `name` (the full name) and
never the code. Both lists are sorted by signups, most first. `countries.length` equals
`totals.countries` and `continents.length` equals `totals.continents`. No paging is needed,
because there are at most ~200 entries.

"Countries reached" means the countries of the people who **joined** through a link, not
the senders' countries.

## 4. Travellers

Make it the selected tile on load, because it matches the table that shows by default.

There's no new endpoint and no new field. One value changes: `invitesSent` on each row is now at
least that row's `signups`. People whose signups came through a copied or forwarded link used to
show **0 sent** beside several signups. They now read the same as the app's own invite screen.
No client change is needed. Keep showing `invitesSent` in the Sent column.

## Tile numbers after deploy

The Sent tile (`totals.sent`) will jump from the current 55 to at least the signup count (102 today).
That's intended: a link forwarded around a group chat is one recorded share but many signups, so
Sent now never reads below signups. Don't add any client-side maths to the tile numbers. Show them as the API returns them.

## Checklist

- [ ] Tiles are clickable and show a selected state. Travellers is selected on load.
- [ ] Sent → referrals table from `/referrals/list` (paged and searchable).
- [ ] Successful → Customers table with `referred=successful`.
- [ ] Countries → two-column country / continent list, full names.
- [ ] No hard-coded numbers. Every tile reads `/referrals/analytics`.
