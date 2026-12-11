# Client integration brief: blocking users, 23 Oct 2026

Apple requires a way for people to stop others seeing or engaging with them.
The server now supports **blocking**. The app needs a **Block** option beside
**Report** in the "…" menu on a profile and on a community post, plus the flow
the client described:

1. what blocking does
2. choose a reason
3. "Blocking…"
4. the Follow button reads **Blocked**

**Status:** on branch `feat/user-blocking` in `kinkane-backend`. Not merged or
deployed yet, and needs migration `0088` on the server.

---

## Checklist (mobile app)

- [ ] Add **Block** to the "…" menu on profiles and on community posts, as its own action next to Report. Blocking does not file a report.
- [ ] Explainer screen, then the reason picker, then call `POST /users/:userId/block` with `{ "reason": "<chosen label>" }` while showing "Blocking…".
- [ ] On 201, set the Follow button to **Blocked**, and refresh or remove that person's posts from any list on screen.
- [ ] On a profile, read `isBlocked` / `hasBlockedYou` (see "The profile").
- [ ] Offer **Unblock**: on the profile when `isBlocked` is true (`DELETE /users/:userId/block`), and in Settings → Blocked users (`GET /users/blocks`).
- [ ] Group comments: when `authorBlocked` is true, hide Reply and Like and don't open the author's profile.
- [ ] Handle `403` with `code: "BLOCKED"` (see "Errors").

## Endpoints

All need `Authorization: Bearer <accessToken>`.

**Block:** `POST /api/v1/users/:userId/block`

```json
{ "reason": "Harassment" }
```

`reason` is optional, up to 200 characters. Send your option's label; the
server stores it as written. Repeating the call is safe. Returns 201:

```json
{ "block": { "id": 52, "name": "Kofi Mensah", "username": "kofi", "photoUrl": null,
             "reason": "Harassment", "blockedAt": "2026-10-23T14:02:11.000Z" } }
```

**Unblock:** `DELETE /api/v1/users/:userId/block` returns 200
`{ "success": true }`, or 404 if you haven't blocked them.

**Blocked users:** `GET /api/v1/users/blocks?limit=20&offset=0` returns
`{ items: [same shape as block], total, limit, offset }`, newest first.

## The profile

`GET /users/:userId` has two new booleans:

| | you blocked them | they blocked you |
|---|---|---|
| `isBlocked` | `true` | `false` |
| `hasBlockedYou` | `false` | `true` |
| `followStatus` | `"blocked"` → show **Blocked** / Unblock | `"none"` → hide Follow |

**If you blocked them**, you see their profile as any non-follower would, with
Unblock in place of Follow: `readerType`, and their shelf when `canViewShelf`
is true (a public shelf; a block ends the follow, so a friends-only shelf stays
closed). Their reviews stay hidden, even on one of their shelf books. Followers,
following and groups return 404, so don't render those tabs.

**If they blocked you**, it's the **limited profile**: name, photo and join
date. `readerType` is null, there are no counts, `canViewShelf` is `false`, and
their shelf, followers, following and groups return 404. Don't render those
tabs.

Every profile now carries `readerType` (null until they take the quiz), for the
"<name>'s Reader Type" card.

## What a block does (both ways)

You don't need to filter anything yourself; the server does it all.

- Neither sees the other's posts in the feed, on book pages or in search.
  Opening one by id returns 404, the same as a deleted post.
- Their comments to each other are hidden, old ones too. `commentCount` already
  leaves them out.
- Neither appears in the other's people search or @-mention suggestions. If
  someone types the handle anyway, it stays plain text.
- Old mentions by the other person drop out of the Mentioned list.
- In a shared book club, comments stay visible, flagged `authorBlocked: true`.
- At block time, follows both ways, notifications about each other and pending
  group invites between them are deleted. Unblocking doesn't bring them back:
  the two have to follow each other again.

## Errors

- `403 { code: "BLOCKED" }` on follow, on replying to a group comment, or on
  liking one. Messages:
  - follow, from the blocker: "Unblock this user to follow them"
  - follow, from the blocked person: "You can't follow this user"
  - replying to a group comment: "You can't reply to this comment"
  - liking a group comment: "You can't like this comment"
- `400` when trying to block yourself, or when the reason is over 200 characters.
- `404` on block when the user doesn't exist.
