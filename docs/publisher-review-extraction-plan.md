# Plan: extracting reviews from publisher long descriptions

Status: **built on `feat/publisher-reviews`** (cut from `main` at `c23f464`,
13 Oct 2026). Phases 0, 2, 3 (local run), 4 and 5 are done; Phase 1 ran on
production read-only, rules only; the production backfill has not run.
Written 12 Oct 2026; updated the same day when the BDS and Nielsen review
data was being removed.

Where the build differs from this plan:

- The migration is **0079**, not 0077: main reached 0078 first.
- The backfill writes each page of 1,000 books with one multi-row upsert
  rather than COPY into a staging table. Local timing (75k descriptions in
  5 minutes, including 1,655 LLM calls) made the extra machinery unnecessary.
- The backfill has a `--force` flag to redo every book after a rules change,
  since an unchanged description otherwise keeps its old result.
- **No empty rows** (changed 13 Oct at the user's request): only books with
  reviews get a `publisher` row, and a row is deleted when its description
  loses them. This replaces the "miss row" design in the Data section below.
  Books without reviews are re-checked on each backfill run; the nightly job
  only sees books changed that day. The backfill gained `--after-id` to
  resume a stopped run.
- **Plain text** (13 Oct): reviews are stored as plain text, not HTML, and
  the hash is taken from the cleaned description. Long descriptions are
  cleaned of HTML when the API returns them. Rewriting them in the database
  was stopped after 2,000 rows because of index cost (see
  changelog/2026-10-13-plain-text-book-descriptions.md).
- The golden set was a manual read of random samples from the local run
  (accolades, quotes and LLM output) rather than 300 hand-labelled books.

## Why

Publishers often put review quotes, author blurbs, reader reviews and awards
inside the ONIX long description, mixed in with the blurb. A read-only scan of
production on 11 Oct 2026 found:

| Long description is… | Books |
|---|---|
| Reviews only (90%+ review text) | 2,175 |
| Mostly reviews (50–89%) | 5,898 |
| Some reviews, mixed into the blurb | 65,122 |
| **Total with extractable reviews** | **73,195** |
| No reviews | 1,577,253 |
| No long description | 392,062 |
| Books checked (not removed) | 2,042,510 |

The BDS and Nielsen reviews are being removed. They were exported first, on
12 Oct 2026: 29,409 reviews in `bds_nielsen_reviews.csv` and 50,815
"checked, no review" rows in `bds_nielsen_checked_no_review.csv`, both in the
project root. Once they're gone, the book page's `review` field is empty for
every book unless something else fills it. Publisher reviews become the main
review source, covering about 73k books.

There is no cleaner source in the feed. The Gardners ONIX sample has only
`TextType` 02 (short description), 03 (long description) and 06 (Select Guide
rating), with no 08 (review quote). The parser stores only 02 and 03 in
`onix_ingester/src/services/parser.service.ts`.

## Decisions

1. **Destination:** a `publisher` source in the existing `book_reviews`
   table. The app reads the same `review` field it does today, so it needs no
   API change.
2. **Long description:** leave it unchanged. Quotes will show both in the
   description and in the reviews section. This is accepted for now.
3. **Method:** a hybrid. Deterministic rules handle the clear cases, and
   Gemini handles only the ones the rules can't split cleanly.
4. **Scope:** all four kinds count: press and critic reviews, author and
   celebrity blurbs, reader reviews (Goodreads and similar), and awards or
   accolade lines.
5. **BDS and Nielsen:** the design works whether or not they come back.
   - If their jobs stay switched on and refill the table, they still rank
     ahead of `publisher`.
   - If they're retired, `publisher` is simply the only source.
   - **Keep the `book_reviews` table** when the BDS/Nielsen rows are deleted.
     Delete rows with `WHERE source IN ('bds', 'nielsen')`, not `TRUNCATE` or
     `DROP`. If the table is dropped anyway, Phase 2 recreates it with the
     same columns.

## Design

### Data

- Add `'publisher'` to `REVIEW_SOURCES` in `src/db/schema/book-reviews.ts`.
  `source` is already a `varchar(16)`, so the value itself needs no migration.
- Change `SOURCE_PREFERENCE` in `book-reviews.service.ts` to
  `['nielsen', 'bds', 'publisher']`. This is harmless when the first two have
  no rows.
- **Migration 0077:** add a nullable `source_hash varchar(32)` to
  `book_reviews`. It holds the md5 of the long description that the row was
  extracted from, so a changed description gets re-extracted and an unchanged
  one is skipped.
- Write one row per ISBN for every book with a long description, including
  "checked, nothing found" rows where `review_html` is NULL. This follows the
  existing miss-row convention, so the nightly job never re-reads a book whose
  text hasn't changed. That is about 1.65M rows, mostly small.
- `source_field` records how the row was produced: `rules` or `llm`.
- Books with no `isbn13` can't be stored, because the table is keyed on ISBN.
  Measure how many candidates this drops in Phase 1. It's expected to be
  small.

### Output format

`review_html` uses the layout BDS used, so the app renders it the way it
already did and `scripts/split-review-quotes.ts` can still parse it:

```html
<b>Winner of the Costa Book Award</b><br /><br />
“A gripping, visceral story.”<br /><i>John Green</i><br /><br />
“Absolutely addictive.”<br /><i>Goodreads reviewer, ★★★★★</i>
```

- Order: accolades first, then quotes in the order they appear in the
  description.
- All text is HTML-escaped. Quote marks are normalised to curly quotes.

### Extraction pipeline

Location: `src/lib/publisher-reviews/`, as pure functions with no database
access, so they're easy to unit test.

1. **Normalise:** strip markup twice, because some feed text is
   entity-encoded HTML. Then decode entities with `html-entities` (already a
   dependency), fix SQL-style doubled quotes, and split into paragraphs. Move
   the decode helpers from `scripts/split-review-quotes.ts` into a shared
   `src/lib/review-text.ts` instead of copying them.
2. **Detect with rules:** port the prototype classifier used for the stats
   above to TypeScript. It finds:
   - paragraphs that open with a quote and end with a short attribution
     (`'…' JILL MANSELL`, `"…" —The New York Times`)
   - inline quotes followed by a dash attribution
   - attributed quotes at the end of a prose paragraph
   - section headings ("Praise for…", "What readers are saying", "Endorsements")
     and the items under them
   - star-rated reader lines, including the mangled `? ? ? ? ?` form
   - **new for this work:** accolade lines, such as "Winner of…", "Shortlisted
     for…", "#1 New York Times bestseller", "A Sunday Times Book of the Year",
     and all-caps banner lines containing BESTSELLER, WINNER, PRIZE or
     SELECTION

   Each match becomes an item `{ kind, quote, attribution }`.
3. **Route:** keep the rules result when every review-like span it found was
   fully parsed. That means the quote is closed, the attribution passes the
   source check, and no praise heading is left with unsplit content. Send the
   description to Gemini when:
   - the rules found review signals they couldn't parse cleanly, or
   - the description isn't English.
4. **Extract with the LLM:** use `gemini-2.5-flash-lite` (the existing
   `GEMINI_FLASH_MODEL`), with the existing retry and fallback setup. The
   model returns JSON items of `{ kind, quote, attribution }`, each copied
   word for word from the description.
5. **Validate (both paths):**
   - Every `quote` and `attribution` must appear verbatim in the normalised
     description, after whitespace normalisation. A model output that fails
     this is dropped, which blocks invented text.
   - Quotes need an attribution. Accolades don't.
   - Reject lines from the book itself: an unattributed quote, or an
     "attribution" that reads like prose ("I repeat the words…").
   - If the LLM output fails validation completely, fall back to whatever the
     rules found.

### The book page's on-demand lookups

`getBookDetail` in `books.service.ts` (around line 4590) calls
`bookReviewsService.fetchOnDemand` (Nielsen) whenever `detail.review` is
empty.

- **If Nielsen is retired:** remove that call along with the integration.
- **If Nielsen stays:** change the trigger to "no Nielsen or BDS review"
  (check `detail.review.source`), not "no review". Otherwise a publisher
  review would stop Nielsen ever being asked about those ~73k books.

## Phases

**Phase 0: port and test (about 2 days)**
- TypeScript port of the rules, the accolade detection, the validator and the
  HTML formatter.
- Unit tests using fixtures from real descriptions found during the
  investigation. Each should give the stated result:
  - *Refugee* (inline dash quote): one item
  - *The Perfect Nurse* (Goodreads section): seven reader items, and the
    excerpt opening is not counted
  - *Pig Heart Boy* (excerpt first, Guardian quote last): one item
  - *The Year of Magical Thinking* (excerpt): no false positive
  - *One Italian Summer* (author blurbs): two items
  - *Born a Crime* (inline mini-quotes plus accolades)
  - *The Shadows Behind Her Smile* (inline "Praise for" with mangled stars)
  - *Far to Go* (whole blurb in quote marks): nothing
- **Golden set:** hand-label 300 production candidates, sampled across the
  three groups and including some non-English ones. Targets: at least 95%
  precision on extracted items, with recall measured and reported. Rules-only
  recall is expected to be lowest on the "some reviews" group.
- **Optional cross-check:** the 233 books in the export with both a BDS and a
  Nielsen review, plus the rest of `bds_nielsen_reviews.csv`, show which
  quotes the suppliers attached to each ISBN. Comparing our extraction with
  them on overlapping books is a cheap recall check.

**Phase 1: dry run against production, read-only (about half a day)**
- Stream production through the pipeline, as was done for the stats, and
  write a CSV/XLSX of the extracted items for a manual read-through.
- Report: how many go through rules versus LLM, the number of LLM calls and
  tokens, validation rejection rates, and how many have no ISBN.
- Confirm the LLM cost against current Gemini pricing before Phase 3. The
  rough size is ~73k calls of under 1k tokens each, which should be small.

**Phase 2: schema and service changes (about 1 day)**
- Migration 0077, `REVIEW_SOURCES`, `SOURCE_PREFERENCE`, and the on-demand
  lookup change from the section above.
- Endpoint contract test: a book with a publisher review returns it on
  `GET /books/:id` with `source: 'publisher'`. If Nielsen stays, a book with
  both a Nielsen and a publisher review returns the Nielsen one.

**Phase 3: backfill (one run, a few hours)**
- `scripts/publisher-reviews-backfill.ts`, built like `bds-backfill.ts`: safe
  to stop and re-run, and it skips rows whose `source_hash` matches.
- Rules output is bulk-loaded through COPY into a staging table and then
  upserted, following the bulk-load pattern used for big catalogue loads. LLM
  calls are throttled by the existing Gemini concurrency limit and written as
  they finish.
- Afterwards, invalidate the cached book details (`book:detail:*`) for the
  books affected.

**Phase 4: keep it current (about 1 day)**
- A nightly cron in `src/jobs/` re-extracts books where there's no
  `publisher` row or `source_hash` differs from the current description.
- To avoid hashing two million descriptions every night, limit candidates to
  books whose `updated_at` is newer than the last successful run's watermark.
  Check that `books.updated_at` has an index first, and add one if it doesn't.

**Phase 5: app team and documentation**
- The `review` object on `GET /books/:id` isn't in the OpenAPI docs yet. Add
  it, including the `source` values.
- Write a client brief at `docs/client-integration-<date>-publisher-reviews.md`.
  It should say that `source` can now be `publisher`, how to label it (for
  example "From the publisher"), and that quotes may repeat the description.
- Add a changelog write-up in `changelog/`, as `CLAUDE.md` requires.

## Risks

- **False positives:** quotes from the book itself counted as reviews.
  Mitigated by requiring an attribution, the verbatim check, and the golden
  set. Excerpts were the main error in the prototype.
- **A gap after deletion:** between removing BDS/Nielsen and finishing the
  Phase 3 backfill, books show no review at all. Either delete after the
  backfill, or accept the gap.
- **Duplication on the book page:** we chose to leave the description
  unchanged, so the same quote can appear twice. It can be revisited later by
  adding a cleaned-description column.
- **Licensing:** these are quotes the publisher supplied as marketing copy for
  retailers. That is lower risk than third-party review text, but worth a
  sentence from whoever owns content licensing before launch.
- **Stale quotes:** handled by `source_hash` and the nightly re-extraction.
- **Non-English descriptions:** sent to the LLM. The rules are tuned for
  English punctuation.

## Not in scope

- Removing quotes from the displayed long description.
- Showing several sources at once. The existing service picks one source per
  book on purpose.
- A per-quote table or API. The `review_html` layout stays parseable if one is
  wanted later.
