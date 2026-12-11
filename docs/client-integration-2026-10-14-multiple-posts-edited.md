# Client integration brief: several posts per book, and "Edited" labels, 14 Oct 2026

This brief covers two changes to community posts.

1. **A reader can now post about the same book more than once.** For
   example, they might post while reading and again when they finish. Each
   one is a separate post in the Activity feed. Nothing gets replaced.
2. **Posts, reviews and comments now say whether they've been edited.**
   Show an "Edited" label when they have.

**Status:** on branch `feat/multiple-posts-edited`, PR not merged yet. It won't
be live on any environment until it's merged and deployed. We'll confirm when it
is.

All paths are under `/api/v1`. Full request and response shapes are in the
OpenAPI docs at `/docs` (schemas `Post`, `Comment`, `MyReview`).

---

## Checklist

Do these in the app:

- [ ] **Posting an update or "finished reading":** always **create** a new
      post with `POST /community/posts`. Don't edit the earlier post. See
      [§1](#1-posting-about-a-book-again).
- [ ] **Edit screen:** only use `PATCH /community/posts/:postId` when the
      reader taps Edit on a specific post. See [§1](#1-posting-about-a-book-again).
- [ ] **Posts, reviews and comments:** show an "Edited" label when
      `isEdited` is `true`. See [§2](#2-showing-edited).
- [ ] **After saving an edit:** update the screen from the PATCH response.
      There's no need to fetch again. See [§3](#3-edit-responses).
- [ ] **Retries:** it's safe to retry a create. Treat both `200` and `201`
      as success. See [§4](#4-retries-and-double-taps).

---

## 1. Posting about a book again

Until now, the server only allowed one post per reader per book. A second
`POST /community/posts` for the same book returned `409 "You have already
posted about this book"`. The app worked around that by editing the
existing post (`myReview.postId`). As a result, a "reading" post was
overwritten by the "finished" one and disappeared from the feed.

**That 409 is gone.** Every `POST /community/posts` creates a new post.

```
POST /community/posts
Authorization: Bearer <access token>

{ "bookId": 48213, "status": "read", "rating": 5, "body": "Finished. Wow.", "isPublic": true }
```

Response `201`:

```json
{ "id": 3122 }
```

**What to change:** when the reader shares an update, or marks a book
finished and writes about it, call `POST`, even if `myReview` is already
set for that book. Keep `PATCH /community/posts/:postId` for when the reader
deliberately edits one particular post.

### Where each post shows up

| Place | What it shows |
|---|---|
| Activity feed, "My posts", posts for a book, book reviews list, search | **Every** post, each as its own item |
| `myReview` (book cards, shelves, search, recommendations, book page) | The reader's **latest** post for that book |
| Friend's book page (`GET /community/users/:friendId/books/:bookId`) | The friend's **latest** post. `rating`, `review` and the edit fields all come from that one post |
| Profile `postCount` | Counts every post |

On the book reviews list (`GET /books/:id/reviews`), the reader's own posts
are still pinned to the top. There can now be several of them. Each has
`isMine: true`.

On the friend's book page, `rating` is `null` if the friend's latest post is
an unrated "reading" post. That's true even if an older post had a rating.

---

## 2. Showing "Edited"

Every post, review and comment now has two new fields:

| Field | Type | Meaning |
|---|---|---|
| `isEdited` | boolean | `true` once the author has changed the content |
| `editedAt` | date-time or `null` | When the content last changed. `null` if never edited |

**Show an "Edited" label whenever `isEdited` is `true`**, for example
"Edited" or "Edited · 2h ago". It's up to design whether to include the time.

What counts as an edit:

- **Post:** a change to the text, the rating, or the status (reading/read).
- **Comment:** a change to the text.

What does **not** count:

- Switching a post between public and private.
- Saving without changing anything, or resending the same text.

Existing posts and comments start with `isEdited: false`.

**Use `editedAt`, not `updatedAt`.** `updatedAt` also changes when the
visibility is switched, so it would label posts "Edited" when nothing the
reader can see has changed.

### Where the fields appear

- **Posts:** the feed (`GET /community/posts`), "My posts"
  (`/community/posts/mine`), posts for a book, a single post
  (`GET /community/posts/:postId`), community search results, and the book
  reviews list (`GET /books/:id/reviews`).
- **Comments:** `GET /community/posts/:postId/comments`. Comments now also
  include `updatedAt`.
- **`myReview`:** everywhere it appears.
- **Friend's book page:** these are named `reviewIsEdited` and
  `reviewEditedAt`, next to `review` and `reviewMentions`.

Example post:

```json
{
  "id": 3122,
  "status": "read",
  "rating": 5,
  "body": "Finished. Wow — that ending.",
  "isPublic": true,
  "createdAt": "2026-10-14T09:12:00.000Z",
  "updatedAt": "2026-10-14T09:40:00.000Z",
  "isEdited": true,
  "editedAt": "2026-10-14T09:40:00.000Z"
}
```

---

## 3. Edit responses

Both edit endpoints now return the item as it stands after the edit, so the
screen can update straight away. `success: true` is still included, so
existing code that checks it keeps working.

**Edit a post:** `PATCH /community/posts/:postId` returns `200`:

```json
{
  "success": true,
  "post": { "id": 3122, "body": "Finished. Wow — that ending.", "isEdited": true, "editedAt": "2026-10-14T09:40:00.000Z", "…": "full Post shape" }
}
```

**Edit a comment:** `PATCH /community/comments/:commentId` returns `200`:

```json
{
  "success": true,
  "comment": {
    "id": 771,
    "body": "Finished it — you were right.",
    "mentions": [],
    "updatedAt": "2026-10-14T09:41:00.000Z",
    "isEdited": true,
    "editedAt": "2026-10-14T09:41:00.000Z"
  }
}
```

---

## 4. Retries and double taps

The old one-post-per-book rule also stopped double taps from creating two
posts. A different guard now does that job.

If a reader sends a post **identical** to one they posted about the same
book in the **last two minutes**, the server doesn't create a second one.
Identical means the same `status`, `rating` and `body`. Instead it returns
the existing post:

- New post: `201 { "id": … }`
- Repeat within two minutes: `200 { "id": <the original post's id> }`

**Treat both as success.** That makes it safe to retry a create after a
timeout. A post that differs in any way creates a new post, and so does the
same post sent more than two minutes later.

You should still disable the Share/Post button while the request is in
flight. This guard is a safety net, not a replacement for that.

---

## Questions

Ask the backend team. The full write-up is in
`changelog/2026-10-14-multiple-posts-per-book-edited-marker.md`.
