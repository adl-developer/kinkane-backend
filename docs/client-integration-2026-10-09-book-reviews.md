# Client integration brief: reviews on the book page, 9 Oct 2026

There's a new endpoint that lists every reader's reviews of a book, with the
signed-in reader's own review always first. Use it for the reviews section on
the book detail screen.

**Status:** on branch `feat/book-reviews-list`, PR not merged yet. It won't be
live on any environment until it's merged and deployed. We'll confirm when it
is.

All paths are under `/api/v1`. Full request and response shapes are in the
OpenAPI docs at `/docs` (schema `BookReview`).

---

## Checklist

Do these in the app:

- [ ] **Book page:** load the reviews section from
      `GET /books/:id/reviews`. See [§1](#1-the-endpoint).
- [ ] **Book page:** style the reader's own review (`isMine: true`)
      differently, and label it when it's private. See
      [§2](#2-the-readers-own-review).
- [ ] **Paging:** page with `offset` and `hasMore`, and keep `offset` at or
      below 10,000. See [§3](#3-paging).
- [ ] **Community lists:** the same 10,000 offset cap now applies to the
      community post, comment and search lists. See
      [§4](#4-community-lists-offset-cap).

---

## 1. The endpoint

```
GET /books/:id/reviews?sort=date_desc&limit=20&offset=0
Authorization: Bearer <access token>
```

**Sign-in is required.** Signed-out readers get a `401`, so don't call it
without a session.

| Query param | Values | Default |
|---|---|---|
| `sort` | `date_desc` (newest first), `date_asc` (oldest first) | `date_desc` |
| `limit` | 1–50 | 20 |
| `offset` | 0–10,000 | 0 |

Response:

```json
{
  "reviews": [
    {
      "id": 3310,
      "userId": 7,
      "userName": "Ama Boateng",
      "userPhotoUrl": "https://…/avatars/7.jpg",
      "bookId": 48213,
      "bookTitle": "Girl, Woman, Other",
      "bookCoverUrl": "https://…",
      "bookExcerpt": { "title": "…", "url": "…", "available": true },
      "rating": 5,
      "status": "read",
      "body": "Twelve voices and not one wasted page.",
      "isPublic": false,
      "likeCount": 2,
      "commentCount": 0,
      "likedByMe": false,
      "isMine": true,
      "createdAt": "2026-10-01T18:04:00.000Z",
      "updatedAt": "2026-10-01T18:04:00.000Z"
    },
    { "id": 3290, "userId": 12, "isMine": false, "…": "…" }
  ],
  "total": 84,
  "sort": "date_desc",
  "limit": 20,
  "offset": 0,
  "hasMore": true
}
```

Each review has the same fields as the posts in the community lists, plus
`isMine`. The fields are flat: the reviewer is `userId`, `userName` and
`userPhotoUrl`, not a nested `author` object.

What's in the list:

- **Every public review of this exact book**, including rating-only reviews
  (`body: null`) and reviews posted while still reading (`status: "reading"`).
- **The reader's own review, even if it's private.**
- **Never anyone else's private review.**
- **Only this edition.** A review of the paperback doesn't appear on the
  hardback's page.

Errors:

| Case | Result |
|---|---|
| Not signed in | `401` |
| `id` isn't a number | `400 { "error": "Invalid book ID" }` |
| `sort`, `limit` or `offset` out of range | `400 { "error": { "<param>": ["…"] } }` |
| No book with that id | `404 { "error": "Book not found" }` |

---

## 2. The reader's own review

- **If the reader has reviewed the book, their review is always the first
  item on the first page**, flagged `isMine: true`. This holds for both sort
  orders. It doesn't appear again on later pages.
- **If they haven't**, every item has `isMine: false`. The list is just
  everyone else's reviews.
- **A private own review** has `isPublic: false`. Only the reader can see it,
  so show a label such as "Only you can see this".
- **After the reader creates, edits or deletes their review**, reload the
  first page so the pinned review is up to date.
- **To edit, delete or like a review**, use its `id` with the existing
  community routes (`PATCH`/`DELETE /community/posts/:postId`,
  `POST`/`DELETE /community/posts/:postId/like`). Creating and editing still
  need Kinkané Plus.

`GET /books/:id` still returns `myReview`. If you only need the reader's own
review (for example, to pre-fill the review form), keep using that.

---

## 3. Paging

- To fetch the next page, send `offset` = previous `offset` + `limit`. Stop
  when `hasMore` is `false`.
- `total` counts every review in the list, including the reader's own.
- **`offset` above 10,000 returns a `400`.** At 20 reviews a page, that's
  500 pages, so a normal reader won't reach it.

---

## 4. Community lists: offset cap

The same cap now applies to the community lists that share these paging
rules:

- `GET /community/posts`
- `GET /community/posts/mine`
- `GET /community/books/:bookId/posts`
- `GET /community/posts/:postId/comments`
- `GET /community/search`

On all of these, an `offset` above 10,000 now returns a `400` instead of a
page. Nothing else about them changed.

### Which book-reviews endpoint to use

`GET /community/books/:bookId/posts` still exists and works as before: public
reviews only, sorted by date, with no `isMine` and no pinning. For the book
page, use the new `GET /books/:id/reviews` instead.
