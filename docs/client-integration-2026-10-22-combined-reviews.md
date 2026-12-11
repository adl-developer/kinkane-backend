# Client integration brief: one reviews section on the book page, 22 Oct 2026

Rachael wants the book page to have **one reviews section** that holds both:

1. **Publisher reviews.** These are the quotes, awards and bestseller lines
   taken from the book's long description. They come back as `review` on
   `GET /books/:id`.
2. **Reader reviews.** These are reviews Kinkané readers have posted about the
   book. They come back from `GET /books/:id/reviews`.

Today these are two separate pieces. The change is to show them together,
under one "Reviews" heading.

**Status:** this is a **client-only change**. Both pieces of data are
already available from the server, and nothing about them has changed. You
just need to call both and show the results in one place.

---

## Checklist

- [ ] **Book page:** call `GET /books/:id` and `GET /books/:id/reviews`, and
      show both results under one "Reviews" heading. See [§1](#1-where-the-data-comes-from).
- [ ] **Book page:** keep the publisher part visibly separate from reader
      reviews inside that section. See [§2](#2-suggested-layout).
- [ ] **Book page:** handle the cases where one side is empty or the reader
      isn't signed in. See [§4](#4-edge-cases).
- [ ] **Answer the open questions** in [§6](#6-open-questions) so we can
      confirm the final layout with Rachael.

---

## 1. Where the data comes from

| | Publisher reviews | Reader reviews |
|---|---|---|
| **Endpoint** | `GET /books/:id` | `GET /books/:id/reviews` |
| **Field** | `review` | `reviews` (a list) |
| **Sign-in needed?** | No | **Yes** (signed out gets `401`) |
| **Paged?** | No. It's one block of text. | Yes: `limit`, `offset`, `hasMore` |
| **Empty when** | `review` is `null` | `reviews` is `[]` |
| **Has rating, likes, comments?** | No | Yes |
| **Full details** | [Publisher reviews brief (13 Oct)](client-integration-2026-10-13-publisher-reviews.md) | [Book reviews brief (9 Oct)](client-integration-2026-10-09-book-reviews.md) |

You can make the two calls at the same time. One doesn't depend on the
other.

### What the publisher part looks like

```json
"review": {
  "reviewHtml": "#1 NEW YORK TIMES BESTSELLER\n\n“Noah’s childhood stories are told with all the hilarity and intellect that characterizes his comedy.”\n— Esquire",
  "source": "publisher",
  "sourceField": "rules"
}
```

- `reviewHtml` is **plain text**, despite its name.
- Awards and bestseller lines come first, then the quotes.
- Each quote is followed by its source on the next line, after `— `.
- Items are separated by a blank line (`\n\n`).
- Don't display `sourceField`. It's for our diagnostics.

### What the reader part looks like

No change from the 9 Oct brief. Each item in `reviews` has the reviewer
(`userName`, `userPhotoUrl`), `rating`, `body`, `status`, likes, comments
and `isMine`. The reader's own reviews are always pinned at the top of the
first page.

---

## 2. Suggested layout

This is a suggestion. Rachael has the final say on the design.

```
Reviews
─────────────────────────────────────────
From the publisher
  #1 NEW YORK TIMES BESTSELLER

  "Noah's childhood stories are told with all the
   hilarity and intellect that characterizes his comedy."
   — Esquire
                                    [Show more]
─────────────────────────────────────────
Reader reviews (84)
  [Your review]      ★★★★★  "Twelve voices and…"
  Ama Boateng        ★★★★☆  "…"
  Kofi Mensah        ★★★★★  "…"
                                    [Load more]
```

Why keep the two parts visibly separate inside the one section:

- **Publisher quotes are marketing.** The publisher chose them to sell the
  book. Readers should be able to tell them apart from honest reviews by
  other readers.
- **They behave differently.** Publisher quotes have no star rating, no
  reviewer photo, and can't be liked, commented on or edited.

---

## 3. Paging

- Show the publisher part **once**, at its place in the section. Don't
  repeat it when the reader loads more reader reviews.
- "Load more" only applies to reader reviews. Send
  `offset` = previous `offset` + `limit` and stop when `hasMore` is `false`.
- The `total` returned by `/reviews` counts **reader reviews only**. It
  doesn't include the publisher quotes.

---

## 4. Edge cases

| Case | What to show |
|---|---|
| Publisher review and reader reviews | Both, as in [§2](#2-suggested-layout). |
| Publisher review only (`reviews` is `[]`) | The publisher part, plus an empty state for reader reviews (for example "No reader reviews yet. Be the first."). |
| Reader reviews only (`review` is `null`) | Reader reviews only. No "From the publisher" heading. |
| Neither | The empty state, or hide the section. See question 5 in [§6](#6-open-questions). |
| Reader isn't signed in | `/reviews` returns `401`, so **don't call it**. Show the publisher part, and a prompt to sign in to see reader reviews. |
| `/reviews` fails | Still show the publisher part. Don't let one failed call hide the whole section. |

Two things to know:

- **Both are per edition.** The publisher quotes and the reader reviews
  belong to this exact edition. A paperback and a hardback of the same book
  can show different reviews.
- **Quotes may repeat the description.** Publisher quotes are taken from the
  long description, which we leave unchanged. So the same quote can appear in
  both the description and the reviews section. That's expected.

---

## 5. Books to test with

These production books all have a publisher review. Post a review on one of
them from a test account to see both parts together.

| id | ISBN | Title |
|---|---|---|
| 1469662 | 9780241391808 | Gilgi, One of Us |
| 3400378 | 9781324099871 | No Way Home |
| 38832 | 9780349421438 | Good Luck Charm |
| 439120 | 9781035047154 | A Glove Shop in Vienna and Other Stories |
| 1318653 | 9781426222474 | The Blue Zones American Kitchen |

---

## 6. Open questions

Please check these with Rachael and let us know. Questions 2 and 3 might need
a small server change, so we'd like to know those answers first.

1. **Order.** Should publisher quotes come **before** reader reviews, or
   **after** them? We suggest before, because they're short and every book
   with quotes has them. Reader reviews are often empty on less popular
   books.
2. **One card or one per quote?** Should all the publisher quotes sit in one
   block, or should each quote be its own card, like a reader review? If it's
   one card per quote, we can send the quotes as a list (quote, source) so
   you don't have to split the text yourselves. Tell us if you want that.
3. **The count.** Should the number in the heading (for example "Reviews
   (84)") count reader reviews only, or include the publisher quotes too?
   Today the server only counts reader reviews.
4. **Long publisher blocks.** Some books have ten or more quotes. Should we
   show the first two or three with a "Show more" button?
5. **Nothing to show.** When a book has no publisher quotes and no reader
   reviews, should the section show an empty state that invites a review, or
   be hidden?
6. **Sorting.** The reader reviews can be sorted newest or oldest first. The
   publisher part would stay where it is whichever sort is picked. Is that
   OK?
