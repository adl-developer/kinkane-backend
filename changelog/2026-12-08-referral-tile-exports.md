# Admin console: export each referral tile's table as CSV

## What changed

On the admin Referrals screen, clicking one of the four tiles swaps the table under the charts. Each of those tables can now be downloaded as a CSV:

| Tile | Export |
|---|---|
| Total Referrals Sent | `GET /admin/console/referrals/list/export?q=` |
| Total Successful Signups | `GET /admin/console/customers/export?referred=successful` (already existed, unchanged) |
| Total Countries Reached | `GET /admin/console/referrals/countries/export?view=countries` or `?view=continents` |
| Travellers | `GET /admin/console/referrals/travellers/export?q=&sort=` |

All of them use the normal admin Bearer token.

## Columns

- **Referrals Sent:** Sender, Sender username, Sender email, Sender country, Receiver, Receiver username, Receiver email, Receiver country, Signed up, Verified (Yes/No). Countries are full names, or `Unknown`.
- **Countries:** Country, Code, Continent, Signups. **Continents:** Continent, Countries, Signups, plus an `Unknown` row when some countries have no continent, so both files add up to the same signups. The on-screen list still leaves those countries out, so it matches the tile.
- **Travellers:** Name, Username, Email, Country (full name, or `Unknown`), Referred by, Sent, Link clicks, Signed up, Verified, Not verified, Countries reached, Points, Joined.

## Decisions

- **Signups reuses the Customers export.** That tile already shows the Customers table filtered to verified referral signups, and its export already accepts the same filter, so a second endpoint would only duplicate it.
- **Countries Reached is one endpoint with two views.** The tile shows two lists side by side with different columns, so each downloads as its own file.
- **The exports follow what is on screen.** Search (`q`) and, for Travellers, sort apply exactly as they do on the listing. This matches the Orders and Customers exports.
- **The cap is the same 5,000 rows.** If an export is ever cut short, the filename says `FIRST-N-OF-M` and the `X-Truncated` header is set. That uses the shared helper the other exports use. Countries and continents have at most about 200 rows, so they are never capped.

## Follow-up from review

- The Travellers listing (`GET /referrals/travellers`) now also returns `country`, the full name, next to `countryCode`. This is an additive field. The export uses it, so it matches the screen and the Sent export.
- The tests now read the CSV with a parser that handles quoted fields. They also check that a non-default sort changes the export's order.

## Out of scope

- No export for the Weekly Referrals or Cumulative Signups charts. Only the tile tables were asked for.

## Verification

`admin-referrals.integration.test.ts` gained four HTTP tests against a scratch Postgres. They check that:

- an admin session is required;
- the headers and row count match the listing's `total`, and the Travellers order matches the listing's sort;
- the referrals export gives full country names and the Verified column;
- the countries and continents files each have as many rows as the tile counts;
- an unknown `sort` or `view` returns 400.

All 17 tests in the suite pass.
