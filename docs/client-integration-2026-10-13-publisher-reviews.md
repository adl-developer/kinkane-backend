# Client integration brief: publisher reviews on the book page, 13 Oct 2026

The book page's `review` field can now come from a new source, `publisher`.
These are the review quotes, author blurbs, reader reviews and awards that
publishers put inside the book's long description, pulled out so they can
show in the reviews section. There is no new endpoint and no change to the
response shape.

**Status:**
- **Reviews: live on production now.** About 97,500 books have a
  `publisher` review, in the plain-text format described below. See
  [§6](#6-books-to-test-with) for books to test with.
- **Plain-text descriptions: not live yet.** This is on branch
  `feat/plain-text-descriptions`. Until it's deployed, `longDescription`
  still comes back as HTML. We'll confirm when it's out.

---

## Checklist

- [ ] **Book page:** when `review.source` is `publisher`, label the section as
      coming from the publisher (for example "From the publisher"). See [§2](#2-labelling).
- [ ] **Book page:** show `review.reviewHtml` as plain text with its line
      breaks. For `publisher` it has no HTML. See [§1](#1-the-field).
- [ ] **Book page:** show `longDescription` as plain text too. It no longer
      contains HTML. See [§5](#5-the-description-is-plain-text-now).
- [ ] **Book page:** expect some quotes to also appear in the description. See
      [§3](#3-quotes-may-repeat-the-description).

---

## 1. The field

`GET /books/:id` already returns `review` (full shape in the OpenAPI docs,
schema `BookDetail`):

```json
"review": {
  "reviewHtml": "#1 NEW YORK TIMES BESTSELLER\n\n“Noah’s childhood stories are told with all the hilarity and intellect that characterizes his comedy.”\n— Esquire",
  "source": "publisher",
  "sourceField": "rules"
}
```

- `source` is `nielsen`, `bds` or `publisher`. When a book has more than one,
  the server picks one: Nielsen, then BDS, then publisher.
- Despite the field name, `reviewHtml` is **plain text** for `publisher`
  reviews:
  - awards and bestseller lines first, one per line
  - each quote in curly quotes, with its source on the next line after `— `
  - items separated by a blank line (`\n\n`)
- A reader review with no name is labelled `Reader review`.
- Nielsen and BDS reviews were HTML. That data is being removed, so expect
  `publisher` only.
- `sourceField` is for our own diagnostics. Don't display it.
- `review` is `null` when no source has anything for the book.

## 2. Labelling

Publisher reviews are quotes the publisher chose for marketing, so present
them as such, for example with a "From the publisher" heading. For `nielsen` and `bds`, keep
what you show today.

## 3. Quotes may repeat the description

The quotes come from the long description (`description`), and we leave that
text unchanged. So the same quote can appear both in the description and in
the reviews section. That's expected for now. Removing the quotes from the
description is a possible follow-up, not part of this change.

## 4. When it updates

Reviews are extracted when the catalogue is loaded, and again overnight
for books whose description changed. A changed review shows on the next page
view.

## 5. The description is plain text now

`longDescription` on `GET /books/:id` used to be light HTML from the
publisher feed. It is now plain text:
- paragraphs are separated by a blank line (`\n\n`)
- line breaks within a paragraph are `\n`
- list items start with `• `

There are no tags and no entities like `&amp;`. Drop any HTML rendering for
this field and show it as text with its line breaks.

## 6. Books to test with

These production books all have a `publisher` review:

| id | ISBN | Title |
|---|---|---|
| 1469662 | 9780241391808 | Gilgi, One of Us |
| 3400378 | 9781324099871 | No Way Home |
| 38832 | 9780349421438 | Good Luck Charm |
| 439120 | 9781035047154 | A Glove Shop in Vienna and Other Stories |
| 1318653 | 9781426222474 | The Blue Zones American Kitchen |

Call `GET /books/{id}` with one of the ids above. `review.source` will be
`publisher`.
