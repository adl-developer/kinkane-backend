# Admin console: every CSV export streams in full, with no row cap

## What changed

Every admin console CSV export now downloads every matching row. Until now each one stopped at 5,000 rows. This covers Orders, Customers, Restock Requests, Referrals Sent and Travellers.

The file is no longer built in one go. It is streamed 500 rows at a time. The URLs, query parameters, columns and the console's download button are unchanged.

## Why

The 5,000-row cap was there to protect the server. Each export ran a single query for the whole list and built the whole file in memory. That was a problem in two ways:

- Past the cap, admins got an incomplete file, flagged only by a `FIRST-5000-OF-N` filename.
- Below the cap, a big list with per-row lookups could still hit the 30-second statement timeout. Travellers runs eight subqueries per row.

Paging fixes both. Each query reads 500 rows, so a longer list only means more pages. No single query or the server's memory grows with the list.

## How it works

- **One shared helper.** `streamCsv` is in `src/lib/csv-export.ts`. Each export hands it a function that fetches one page; the helper writes the header and then each page as it arrives. When the client reads slowly, the helper waits before writing more, so memory stays flat.
- **One snapshot.** Every page is read inside one read-only, repeatable-read transaction. Paging by offset over live data would otherwise move under a new order or signup, and one row would appear twice. Inside the snapshot the list cannot move. To support this, the list functions behind the exports take an optional database handle. The orders and customers lists also gained an id tie-breaker on their sort, so rows with the same timestamp cannot swap between pages.
- **Failures.** If the first page fails, the admin gets a normal error response. If a later page fails, the 200 status has already been sent, so the server cuts the connection. The browser then reports a failed download instead of saving a partial file that looks complete. The failure is logged.

## API shape changes

- `X-Total-Rows` is still sent, before the first byte of the file.
- `X-Exported-Rows`, `X-Truncated` and the `…-FIRST-N-OF-M.csv` filename are gone, because an export can no longer be cut short.
- The filename is always `kinkane-<name>-<date>.csv`.

## Out of scope

- No background export job, with emailed links or polling. Streaming handles the sizes we have, and a job would need storage and new console UI.
- Countries and continents are still built in one go, because they have at most about 200 rows.
- Each page still runs the list's own count and summary queries, which is cheap at 500 rows per page. A dedicated export query could skip them if exports get very large.

## Verification

`csv-export.integration.test.ts` runs the helper against a real Postgres with a page size of 2. It checks that:

- every row comes through across pages, in order, and `X-Total-Rows` matches;
- a row inserted outside the export after the first page neither repeats nor shifts any row (this test fails when the transaction is switched to read committed);
- a failure on the first page returns a 500;
- a failure on a later page cuts the connection.

The existing Orders, Customers, Restock and referral export tests still pass.
