# Refreshing recommendations no longer times out

## What changed

`PATCH /recommendations/refresh` (and the guest quiz) could fail with a 500 after 30 seconds, with "canceling statement due to statement timeout". Prod logs on 2026-12-11 show it for a reader with 10 picked books and about 190 hidden books and editions.

The rule that hides other editions of a book you have already seen used to run inside the similarity query. Now the database runs the similarity search on its own, and the app removes those editions from the rows that come back.

## Why

That rule matches editions by folded title and first author using regular expressions. With the rule inside the query, Postgres could not use the vector index (HNSW). On prod it scanned about 500k books, folded every title, and joined 826k contributors. `EXPLAIN ANALYZE` was still running at 90s. The same query without the rule used the index and took 3.5s.

## How it works now

- The SQL conditions for every tier keep only the cheap checks: excluded book ids, the feed filter, and "has an author".
- `fetchFirstAuthors` already loaded each candidate's first author. It now also runs `filterExcludedWorks` on those rows, the in-memory version of the same rule. The vector tiers, the genre fallback and the filler all skip the books it flags.
- The works to hide are the reader's picked books plus their shelf and removed works (`excludedWorksOf`). The guest path passes the picked books only.
- The list still fills to 50. Each tier keeps fetching until it has enough. The vector tier also has a wider second pass when a full pool comes back short.

## Decisions

- **The rule now lives in the app as well as in SQL.** `exclusions.contract.test.ts` already checks that both versions give the same answer, so the two cannot drift apart unnoticed.
- **Trade-off:** hidden editions still use up places in the similarity pool before they are removed. A reader who has hidden a lot may get a few books from the lower tiers near the end of the list. The list is still 50 long.

## Out of scope

- Explanations go through a limit of 5 Gemini calls at a time across the whole server (`pLimit(5)`). Under heavy load, explanations come back blank, and those lists are cached for 48 hours. Prod hasn't hit this in the last 14 days, so it is left for a separate change.

## Verification

- Unit tests: 12 files, 246 tests pass. `tsc --noEmit` is clean.
- New integration test in `recommendation-fill.integration.test.ts`: it hides works in the strict, reach and genre tiers. It checks that none of them come back and that the list still fills to 50. The existing "fills to the target in tier order" test in that file fails the same way on the previous code, so that failure is not caused by this change.
- HTTP load test on a local 83k-book catalogue, Gemini stubbed at 300ms, 50 test readers, 2 minutes per level:

  | Requests at once | p95 before | p95 after | Completed per sec before | Completed per sec after |
  |---|---|---|---|---|
  | 1 | 3.92s | 1.21s | 0.4 | 1.1 |
  | 50 | 15.85s | 9.13s | 4.4 | 6.1 |
  | 100 | 30.14s | 10.23s | 4.2 | 11.3 |

  No errors, timeouts or short lists in either version. Sampled responses contained no hidden editions. At up to 25 requests at once both versions are capped by the Gemini explanation limit, so they look the same there.
- Not tested at prod's ~1.2M books.
