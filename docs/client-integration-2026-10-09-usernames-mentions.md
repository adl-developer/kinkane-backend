# Client integration brief: usernames and @mentions, 9 Oct 2026

Every reader now has a unique `@username`, and people can be @-mentioned in
anything readers write: reviews, comments, group descriptions, the current-read
description, group discussions and shelf notes.

**Status:** on branch `feat/usernames-mentions` in `kinkane-backend`, pushed
but not merged. It isn't live on any environment yet. We'll confirm when it's
deployed. Everything below is additive, so current app builds keep working
before and after the deploy.

All paths are under `/api/v1`. Full shapes are in the OpenAPI docs at `/docs`
(schemas `MentionRef`, `MentionFeedItem`, `UserSummary`).

---

## Checklist

- [ ] **Signup screen:** add an optional username field.
  - Check it as the user types with `GET /users/username-available` (debounced, works signed out).
  - Send the value as `username` on `POST /auth/signup`, and on `POST /auth/social` too.
- [ ] **Settings:** show the current username and let the user change it with `PATCH /user/settings/username`.
- [ ] **Everywhere a person is shown:** show `@username` where the design wants it. Every user object now carries it (`username`, or `userUsername` / `friendUsername` on flat objects).
- [ ] **Everywhere mentionable text is shown:** make each mention tappable using its positions array (see "Rendering text" below).
- [ ] **Text inputs:** show the typeahead after `@` using `GET /community/mention-suggestions`.
- [ ] **Notifications:** handle the new `mention` type, for both the in-app card and the push tap.
- [ ] **Notification settings:** add the new `mentions` toggle.
- [ ] Optional: a "Mentions" list from `GET /user/mentions`.

## Usernames

**`username` can be null.** Web-shop guest accounts never get one, and an
account could briefly lack one around the deploy. Wherever you show
`@username`, fall back to the display name when it's null.

**Rules.** 3–20 characters of `a-z 0-9 _ .`, not starting or ending with a
dot, no `..`. We trim, drop one leading `@` and lowercase before checking, so
`@Ama_Reads` becomes `ama_reads`. Some names are reserved (`admin`, `support`,
anything containing `kinkane`, and others).

**`GET /users/username-available?username=ama_reads`** always returns 200:

```json
{ "username": "ama_reads", "available": true }
```

- `username` is what would be saved. Show it, because it may differ from what was typed.
- When `available` is false there's a `reason`: `invalid_format`, `reserved`, `taken` or `too_soon`.
- Signed in, your own name comes back `{ "available": true, "current": true }`. Use that to disable Save.
- With `too_soon` there's also `nextChangeAt`.
- Rate limit: 120 checks per 15 minutes per user (per IP when signed out). Debounce as the user types.

**Signup** (`POST /auth/signup`, `POST /auth/social`): `username` is optional.

- **Bad format or reserved:** 400, `{ "error": { "username": ["…"] } }`, the same as other field errors.
- **Taken:** 409, `{ "error": "That username is taken", "code": "USERNAME_TAKEN" }`. A taken email is also a 409, so tell them apart by `code`.
- **Not sent, or blank:** we generate one from the name. `""` counts as not sent. The response's `user.username` is always set.

**Change** (`PATCH /user/settings/username`, body `{ "username": "…" }`). Returns `{ username, usernameChangedAt, nextChangeAt }`. Errors by `code`:

- `USERNAME_TAKEN` (409)
- `USERNAME_UNCHANGED` (409)
- `USERNAME_INVALID` or `USERNAME_RESERVED` (422)
- `USERNAME_CHANGE_TOO_SOON` (429, with `nextChangeAt`)

The limit is one change every 30 days. The first change after signup is
always allowed. A name you give up is kept for you for 30 days, and switching
back to it counts as an undo: it's allowed even inside the 30 days, and the
availability check reports it as available.

`GET /user/settings` now includes `username`, `usernameChangedAt` and
`nextUsernameChangeAt` (null means the user can change it now).

**Profile by username:** `GET /users/by-username/ama_reads` returns the same
response as `GET /users/:userId`. You don't need it for tapping a mention,
because mentions carry the `userId`.

## Writing text

Nothing changes. Send what the user typed, with `@username` in it. Handles that
don't name anyone stay as plain text. When editing, send back exactly what we
returned.

- Matching is case-insensitive. `@Ama_Reads` links to `ama_reads` and comes back lowercased.
- A full stop after a handle isn't part of it, so "thanks @ama." links `ama`.
- Email addresses (`ama@example.com`) are never treated as mentions.
- At most 20 different people are linked per piece of text. Further handles stay as plain text.

## Rendering text

Text comes back already showing `@username`, so it reads correctly with no
work. Next to it is an array of the linked handles:

```json
{
  "body": "You have to read this, @ama_reads!",
  "mentions": [{ "userId": 4412, "username": "ama_reads", "start": 23, "length": 10 }]
}
```

- `start` and `length` are **UTF-16 code units**. That's what JS/Dart string indices and Swift `NSRange` use, so slice directly. `length` includes the `@`.
- Tap → `GET /users/:userId` (or your own profile, if `userId` is you).
- `@deleted` in text is a deleted account and isn't linked.

Which field holds the positions:

| Where | Text field | Positions field |
|---|---|---|
| Posts / reviews, my review, comments, group discussion comments | `body` | `mentions` |
| Group (detail, lists, search) | `description` | `descriptionMentions` |
| Group shelf entry | `description` | `descriptionMentions` |
| Shelf entries, `/books/:id` status, public notes | `note` | `noteMentions` |
| Friend's book detail | `review`, `note` | `reviewMentions`, `noteMentions` |

## Typeahead

`GET /community/mention-suggestions?q=am&context=post:3310` returns
`{ users: [{ id, username, name, photoUrl }] }`, up to 10, best first.

- `q` is what's typed after `@`. It can be empty, which shows the conversation and your friends.
- `context` is where the user is typing: `post:<postId>`, `group:<groupId>` or `group_book:<groupBookId>`. It puts the people in that conversation first. It's optional.
- Insert `@` + `username` + a space.
- Not Plus-gated, because group discussions are open to every member. Posting a review or community comment still needs Plus, as before.

## Notifications

There's a new notification type, `mention`. Its `data` carries:

- `sourceType`: one of `post`, `comment`, `group`, `group_book`, `group_comment`, `book_note`
- whichever ids apply: `postId`, `commentId`, `groupId`, `groupName`, `groupBookId`, `groupCommentId`, `parentCommentId`, `bookId`, `bookTitle`
- the person who mentioned you: `mentionerId`, `mentionerName`, `mentionerUsername`, `mentionerPhotoUrl`
- `excerpt` and `excerptMentions`
- `restricted`

If `restricted` is true, the user was mentioned in a **private group they
aren't in**. There's no excerpt and no comment ids, so show "X mentioned you in
<groupName>" and open the group page (the "needs an invite" screen).

Push: the title is "You were mentioned", and the body reads like "Kofi
mentioned you in a comment on a post about Beloved." `data.type` is `mention`,
plus `sourceType` and the same ids as strings. Restricted pushes leave out the
comment ids, as above.

Where to go on tap:

| `sourceType` | Open |
|---|---|
| `post` | the post (`postId`) |
| `comment` | the post (`postId`), scrolled to `commentId` |
| `group` | the group page (`groupId`) |
| `group_book` | the group's current read (`groupId`, `groupBookId`) |
| `group_comment` | that discussion (`groupId`, `groupBookId`), scrolled to `groupCommentId`; for a reply, its thread under `parentCommentId` |
| `book_note` | the book page (`bookId`), where public notes are shown |
| any, with `restricted: true` | the group page (`groupId`) |

Other rules worth knowing, so nothing looks like a bug:

- Mentions in a private post or private note aren't notified until it's made public.
- Each person is notified once per piece of text, however often it's edited.
- Mentioning yourself links but never notifies.
- If you're mentioned in a new comment on your own post, you get the usual "new comment" notification, not a separate mention one.

Notification preferences gain a `mentions` toggle.

## "Mentioned me" list

`GET /user/mentions?limit=&offset=` returns `{ mentions: [...], total, limit, offset }`, newest first. Each item has:

- `sourceType`
- `author` (a user summary, or null if deleted)
- `excerpt`, with its `mentions` positions
- `restricted`
- `target`, with the same navigation keys as the notification

A `restricted` item's text is hidden, either because it's in a private group
or because it was made private after the fact. If an edit removes the mention,
the item drops out of the list.
