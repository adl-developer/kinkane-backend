# Community search: posts found through their comments

**Endpoint:** `GET /api/v1/community/search` — same parameters as before (`q`, `filter`, `limit`, `offset`).

## What changed

Community search now also returns a post when one of its **comments** contains what you searched for. Before, only the book title and the post's own text counted, so you couldn't find a conversation happening under a post.

Two related changes shipped alongside this:

- Posts no longer match on the book's long description or ISBN. They match on the book's **title and subtitle** only.
- Groups match on their **name** only, not their description.

Both changes cut down results that had no visible connection to the search.

## The new field: `matchedComment`

Every post result now has a `matchedComment` field.

- It's **`null`** when the post matched on its book title or subtitle, or on the post's own text. That covers most results, and they look exactly as they did before.
- It's **an object** when the post is in the results **only because of a comment**. It holds the comment that best matches the search.

```json
"matchedComment": {
  "id": 364,
  "userId": 4371,
  "userName": "Ama Owusu",
  "userUsername": "ama_o",
  "userPhotoUrl": null,
  "body": "@kofi_reads the Cape Coast Castle chapters wrecked me.",
  "createdAt": "2026-10-25T06:13:24.880Z",
  "mentions": [
    { "userId": 4370, "username": "kofi_reads", "start": 0, "length": 11 }
  ],
  "links": []
}
```

| Field | Type | Notes |
|---|---|---|
| `id` | integer | The comment's id |
| `userId` | integer | Who wrote the comment |
| `userName` | string | Display name |
| `userUsername` | string \| null | Handle, without `@` |
| `userPhotoUrl` | string \| null | Avatar |
| `body` | string | Rendered exactly as in the comment thread: @handles and short links already in place |
| `mentions` | array | Linked @handles in `body`: same shape and offsets as on a comment |
| `links` | array | Short links in `body`: same shape as on a comment |
| `createdAt` | ISO date-time | When the comment was posted |

## Full sample response

A search for `cape coast`. The post's own text doesn't mention it, but Ama's comment does:

```json
{
  "users": [],
  "posts": [
    {
      "id": 1379,
      "userId": 4370,
      "userName": "Kofi Mensah",
      "userUsername": "kofi_reads",
      "userPhotoUrl": null,
      "bookId": 7782,
      "bookTitle": "Homegoing",
      "bookCoverUrl": null,
      "rating": 5,
      "status": "read",
      "body": "Couldn't put it down.",
      "isPublic": true,
      "createdAt": "2026-10-25T06:13:24.871Z",
      "updatedAt": "2026-10-25T06:13:24.871Z",
      "editedAt": null,
      "bookExcerpt": null,
      "likeCount": 0,
      "commentCount": 1,
      "likedByMe": false,
      "mentions": [],
      "links": [],
      "isEdited": false,
      "matchedComment": {
        "id": 364,
        "userId": 4371,
        "userName": "Ama Owusu",
        "userUsername": "ama_o",
        "userPhotoUrl": null,
        "body": "@kofi_reads the Cape Coast Castle chapters wrecked me.",
        "createdAt": "2026-10-25T06:13:24.880Z",
        "mentions": [
          { "userId": 4370, "username": "kofi_reads", "start": 0, "length": 11 }
        ],
        "links": []
      }
    }
  ],
  "groups": [],
  "total": { "users": 0, "posts": 1, "groups": 0 },
  "filter": "posts",
  "limit": 20,
  "offset": 0
}
```

## What the app should do

1. **When `matchedComment` is not null, show it on the post card**, for example a line under the post: *"Ama Owusu commented: the Cape Coast Castle chapters wrecked me."* Without it, the reader sees a post that doesn't seem to mention what they searched for.
2. **Render `body` with `mentions` and `links`** the same way you render a comment in the thread, so @handles and short links are tappable.
3. **Tapping it should open the post's comments.** `matchedComment.id` identifies the comment if you want to scroll to or highlight it.
4. **When it's `null`, change nothing.** The card looks as it does today.

Older app versions can ignore the field. Nothing else in the response has changed.

## Order of results

Posts come back in this order:

1. The book title starts with the search
2. A word in the book title starts with the search
3. The post contains the exact words searched
4. The post contains the search words, in any order
5. The book title is a close match (typos)
6. The book title or subtitle contains the words, in any order
7. **Only a comment matched.** These posts always come last.

## How comments are matched

Comments are matched the same way post text is:

- Words in any order, and in other forms: `reading` also finds `read`.
- A phrase in quotes must appear as written: `"slow burn"`.
- From three characters, part of a word matches: `gripp` finds `gripping`.
- @mentions are matched only by the words around them, not by the mentioned person's handle.

## What doesn't count

A comment only brings a post into the results if the searcher could see that comment under the post. These are left out:

- comments hidden by a moderator
- comments from someone the searcher has blocked, or who has blocked them
- comments from blacklisted accounts
- comments on private posts

## Not included

- Shelf (library) reviews and book-club (group) comments are not searched.
- No highlighting of the matched words. `body` is the full comment.
