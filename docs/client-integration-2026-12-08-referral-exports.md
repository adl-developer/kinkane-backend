# Admin console: export buttons for the referral tiles, and full-length exports (client brief)

**Audience:** whoever builds the admin console.
**Status:** pushed on `feat/admin-referral-exports` in `kinkane-backend`. It needs merging and deploying before it goes live. No migration and no new config. We'll confirm when it's live.
All paths are under `/admin/console` and use the normal admin Bearer token. The field-by-field contract is in `/docs` under **Admin Console**. If this page and the spec disagree, the spec is right.

## What changes on the screen

On the Referrals screen, each tile swaps the table under the charts (see the drill-downs brief of 2026-11-26). Each of those tables now gets an **Export** button. The button downloads exactly what the table shows, using the current search box and, for Travellers, the current sort.

| Tile selected | Export button calls |
|---|---|
| Total Referrals Sent | `GET /referrals/list/export?q=` |
| Total Successful Signups | `GET /customers/export?referred=successful&q=`. This existing endpoint is unchanged. |
| Total Countries Reached | Two buttons, one over each list: `GET /referrals/countries/export?view=countries` and `?view=continents` |
| Travellers | `GET /referrals/travellers/export?q=&sort=` |

Leave out `q` when the search box is empty. Pass `sort` exactly as the table's Sort by dropdown has it: `points`, `signups` or `recent`.

## How to trigger the download

These are authenticated `GET`s that return a file, the same as the existing Orders, Customers and Restock exports. A plain `<a href>` can't send the Bearer token, so use the approach the console already uses for those exports: fetch with the token, then save the blob.

```ts
const res = await fetch(`${API}/admin/console/referrals/travellers/export?${params}`, {
  headers: { Authorization: `Bearer ${token}` },
});
if (!res.ok) throw new Error(`Export failed (${res.status})`);
const blob = await res.blob();
const name = /filename="([^"]+)"/.exec(res.headers.get('content-disposition') ?? '')?.[1] ?? 'export.csv';
const url = URL.createObjectURL(blob);
Object.assign(document.createElement('a'), { href: url, download: name }).click();
URL.revokeObjectURL(url);
```

Use the filename from `Content-Disposition`. It is always `kinkane-<name>-<YYYY-MM-DD>.csv`.

## The files

**Referrals Sent:** newest first.
`Sender, Sender username, Sender email, Sender country, Receiver, Receiver username, Receiver email, Receiver country, Signed up, Verified`
Countries are full names, or `Unknown`. Verified is `Yes` or `No`.

**Countries** (`view=countries`): most signups first.
`Country, Code, Continent, Signups`

**Continents** (`view=continents`): most signups first.
`Continent, Countries, Signups`
The file may end with an `Unknown` row for countries we couldn't place on a continent, so it adds up to the same signups as the countries file. The on-screen list leaves that row out, so it still matches the tile.

**Travellers:** in the chosen sort.
`Name, Username, Email, Country, Referred by, Sent, Link clicks, Signed up, Verified, Not verified, Countries reached, Points, Joined`

## Every export is now complete (affects the existing buttons too)

Orders, Customers, Restock Requests and the new referral exports no longer stop at 5,000 rows. They download every matching row, streamed from the server in pages.

- **Remove** any handling of `X-Exported-Rows`, `X-Truncated` or `…-FIRST-N-OF-M.csv` filenames, and any "export was truncated" message. Those headers and filenames no longer exist.
- `X-Total-Rows` is still sent, before the file, if you want to show a row count.
- **A large export can take a few seconds.** Show a loading state on the button and disable it until the download finishes, so a second click doesn't start a second export.
- **Error handling.** A `400` (a bad `sort` or `view`) or `401`/`403` comes back as JSON with no file. If the server hits a problem halfway through a large export, it cuts the connection, so `res.blob()` rejects with a network error rather than giving you half a file. Treat both cases as "Export failed, try again".

## One small addition to the Travellers table

Each row from `GET /referrals/travellers` now also has `country`, the full country name (e.g. `"Netherlands"`), or `null` when we couldn't place them. It sits next to the existing `countryCode`. If the console currently turns the code into a name itself, you can use `country` instead and show `Unknown` for `null`. Nothing breaks if you don't.
