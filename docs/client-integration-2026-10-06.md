# Client integration brief: server updates, 28 Sep – 6 Oct 2026

This covers every server change merged between 28 September and 6 October 2026
(PRs #103–#118) that the mobile or web app needs to know about. It ends with
the notification text changes that are **planned but not yet built**.

All paths are under `/api/v1`. Full request and response shapes are in the
OpenAPI docs at `/docs`.

---

## Checklist

Do these in the app:

- [ ] **Notifications:** treat every notification `id` as an integer (the
      `fr_42` string ids are gone).
- [ ] **Notifications:** let readers mark friend requests read, and add
      "clear one" and "clear all". See [§1](#1-notifications).
- [ ] **Notifications:** render the two new types, `follow_accepted` and
      `new_recommendation`.
- [ ] **Follow:** when a profile has `incomingFollowRequest`, show Accept and
      Decline *as well as* Follow. Following back is allowed while their
      request is waiting. See [§2](#2-follow-requests).
- [ ] **Book clubs:** build the shared bookshelf and discussion. See
      [§3](#3-book-club-bookshelf-and-discussion).
- [ ] **iOS:** App Store purchase of Kinkané Plus. See [§4](#4-kinkané-plus-through-the-app-store-ios).
- [ ] **App links:** register `/redirect/*` in the iOS and Android association
      files. See [§5](#5-app-links-move-under-redirect).
- [ ] **Author search:** page with `offset` and `hasMore`. See [§6](#6-search-and-books).
- [ ] **Books:** show `mainGenre`, and handle it being `null`.

---

## 1. Notifications

PRs #105 (29 Sep), #118 and #117 (6 Oct).

### The list now holds only stored notifications

`GET /user/notifications?limit=&offset=` returns:

```json
{
  "notifications": [
    { "id": 812, "type": "friend_request", "createdAt": "…", "readAt": null, "data": { … } }
  ],
  "total": 14,
  "unreadCount": 3,
  "limit": 20,
  "offset": 0
}
```

What changed for the app:

- **`id` is always an integer.** Friend requests used to have string ids like
  `"fr_42"`. They now have numeric ids like every other notification.
- **Friend requests can be marked read** with `PATCH /user/notifications/read`
  `{ "ids": [812] }`, like any other notification. Accepting or declining a
  request also marks it read.
- **`unreadCount` counts only notifications not yet read.** A pending friend
  request that has been marked read no longer adds to the badge.
- **Marking read doesn't remove a notification.** It stays in the list until
  the reader clears it.

### Clearing

```
DELETE /user/notifications/:id   → 200 { "cleared": 1 }
DELETE /user/notifications       → 200 { "cleared": <n> }
```

| Case | Result |
|---|---|
| Clear one, read or unread | Removed |
| Clear one that isn't the caller's | `404` |
| Clear one that's a friend request still waiting for an answer | `409 { "code": "FRIEND_REQUEST_PENDING" }`: tell the reader to accept or decline it first |
| Clear all | Removes everything except friend requests still waiting for an answer |

A cleared request that's declined and later sent again comes back as a new,
unread notification.

### Notification types and their `data`

| `type` | `data` |
|---|---|
| `friend_request` | `{ followRequestId, senderId, senderName, senderPhotoUrl, status }`. `status` is `pending`, `accepted` or `declined`. The name and photo are the sender's current ones. |
| `follow_accepted` **(new)** | `{ followRequestId, accepterId, accepterName, accepterPhotoUrl }` |
| `new_recommendation` **(new)** | `{ bookId, bookTitle, bookAuthor, bookCoverUrl }` |
| `post_comment` | `{ postId, commentId, commenterId, commenterName, commenterPhotoUrl, commentPreview, bookId, bookTitle, bookAuthor, bookCoverUrl }` |
| `post_like` | `{ postId, likerId, likerName, likerPhotoUrl, bookId, bookTitle, bookAuthor, bookCoverUrl }` |
| `group_invite` | unchanged |

`follow_accepted` and `new_recommendation` used to arrive only as a push, with
nothing in the list. Notifications from before 28 September aren't backfilled.

### Push payloads

Every value in a push's `data` is a **string**:

| Push `data.type` | Other keys |
|---|---|
| `friend_request` | `senderId` |
| `friend_request_accepted` | `accepterId` |
| `post_comment` | `postId`, `commentId` |
| `post_like` | `postId` |
| `new_recommendation` | `bookId` |
| `group_invite` | `groupId` |

> **Watch out:** an accepted follow request is `friend_request_accepted` in the
> push but `follow_accepted` in the list.

The follow-request push and the email sender name now spell **Kinkané** with
its accent (#105).

---

## 2. Follow requests

PR #105 (29 Sep), changed on 12 Oct.

**`GET /users/:userId`** and people search results have a field:

```json
"incomingFollowRequest": { "requestId": 902, "requestedAt": "2026-09-28T20:48:04.353Z" }
```

or `null`. When it's set, this person has asked to follow the reader and is
waiting for an answer. Show **Accept** and **Decline**
(`PATCH /users/follow-requests/:requestId/accept` or `/decline`).

Follows go one way, like Instagram. The reader can also tap **Follow** to ask to
follow them back, even while their request is still waiting. Keep the Follow
button alongside Accept/Decline. Each request is answered separately. Accepting
theirs doesn't send, accept or cancel the reader's own request.

> **Changed on 12 Oct:** at first, sending a request back was refused with a 409
> `INCOMING_FOLLOW_REQUEST_PENDING`, and this brief said to show Accept/Decline
> *instead of* Follow. That error has been removed and the server will never
> send it. Drop any handling for it.

**`POST /users/:userId/follow`** returns 409 in only two cases, neither with a
`code`: "Follow request already sent" and "You are already following this
user".

---

## 3. Book club bookshelf and discussion

PR #109 (3 Oct). **Full guide:**
[group-bookshelf-client-brief.md](group-bookshelf-client-brief.md).

- `GET /groups/:groupId` has a new `shelf` block: the current read and how many
  books are on Want to Read and Finished. It's `null` when the viewer can't see
  the shelf.
- The `viewer` block has three new flags: `canSeeShelf`, `canManageShelf` and
  `canComment`. Use these flags. Don't re-derive the rules yourself.
- The owner can manage three shelves (Currently reading, Want to read, Finished
  reading). Members can comment on the current read, reply one level deep and
  like comments.
- Error codes to handle: `CURRENT_BOOK_EXISTS` (409, finish or remove the
  current book first) and `DISCUSSION_CLOSED` (comments only open on the
  current read).
- A comment can be reported with `POST /reports` and `groupCommentId`. A
  reporter who can't see a private club gets `404`.

---

## 4. Kinkané Plus through the App Store (iOS)

PR #114 (5 Oct). **Full guide:**
[apple-iap-mobile-integration.md](apple-iap-mobile-integration.md).

- `POST /user/subscription/apple/verify` `{ transactionId }` after a purchase
  or restore. Finish the StoreKit transaction only **after** this succeeds.
- `GET /user/subscription` has three new fields:
  - `provider`: `"stripe"`, `"apple"` or `null`
  - `appleIapAvailable`
  - `appleAppAccountToken`: pass it when starting a purchase
- When `provider` is `"apple"`, hide the Stripe cancel and change-plan controls.
  Those endpoints return `409 MANAGED_BY_APPLE` with a `manageUrl`.
- Other 409 codes: `APPLE_SUBSCRIPTION_INACTIVE`, `APPLE_SUBSCRIPTION_IN_USE`.
- Show App Store prices from StoreKit. `GET /plans` still returns Stripe prices
  only.
- Before deleting an account with a renewing App Store subscription, tell the
  reader to cancel it in Settings. The server can't cancel it for them.

---

## 5. App links move under `/redirect`

PR #107 (30 Sep). **Full guide:** [app-links-client-brief.md](app-links-client-brief.md).

Every link the server sends that should open the app is now
`https://kinkane.app/redirect/<path>`. That covers referrals, emails,
password reset, email change and `upgradeUrl` on 402 responses.

- Register `/redirect/*` in the iOS and Android association files.
- Keep the old unprefixed paths registered too, because links already sent don't
  have the prefix ([deep-links.md](deep-links.md) lists them).
- The web host must forward `/redirect/*` to the API.
- Stripe checkout return URLs keep their plain paths.

---

## 6. Search and books

| Change | PR | What the app sees |
|---|---|---|
| **Author typeahead pages** | #103 | `GET /authors/search` honours `offset`, `limit` goes up to 50, and the response adds `limit`, `offset` and `hasMore`. Keep requesting until `hasMore` is `false`. Each item is `{ personName, bookCount }` (the docs used to say `name`). Editors, translators and illustrators are now included. |
| **Author names in any order** | #103 | "Shakespeare, William" and "William Shakespeare" give the same results. No app change needed. |
| **`mainGenre` on books** | #106 | `GET /books` (v1 and v2) and `GET /books/:id` return `mainGenre: { name, slug }` or `null` (about 30% of books). `slug` works as `?genre=`. |
| **Shop hides unbuyable books** | #106 | `GET /books?shoppable=true` now leaves out books that can't be bought, and `total` counts only buyable ones. Order: in stock, then to order; books restricted in the reader's country come last in each. A to-order book with `availableQuantity: 0` can't be added to the basket, so disable the button. |
| **Search shows each book once** | #111 | Search and typeahead show one edition per book (on the shelf first, then hardback, then paperback). This **reverses** the 28 Sep change that listed every edition. If you built grouping for that, it now always gets one row per book. |
| **Recommendation feeds are in stock only** | #113 | Trending, personalised, similar, basket carousel, reader-type rail and bestsellers only return books with shelf stock, so `inStock` is always `true` there. Search, browse and other editions still include order-in books. |

---

## 7. No app change needed

These change behaviour readers will notice, but the API is the same:

- **Quiz and recommendations hide books you've read** (#110). Every edition of
  a book you've read, own or swiped away is hidden from quiz results, the home
  feed, "you may also like", the reader-type rail and recommendation emails.
  Sequels are still shown.
- **Quiz answers save if you signed up first** (#115). Before this fix, readers
  who created an account before taking the quiz got an empty personalised feed.
  The nine readers affected have been restored.
- **Books restricted only in other countries can be bought** (#106).
  Add to basket used to refuse any book with a market restriction anywhere.

---

## 8. Coming next: clearer notification text (not live yet)

> **Status:** planned and not built. **Nothing here is live.** The tables show
> the target text so the app team can plan. Two points are still waiting on a
> product decision; see below.

### Push text

| Event | Today | Planned |
|---|---|---|
| Comment | **New comment on your post**<br>"{name} commented on your post about {book}." | **New post comment**<br>"{name} has commented on your post" |
| Follow request | **New friend request**<br>"{name} wants to connect with you on Kinkané." | **New friend request**<br>"{name} has requested to follow you" |
| Follow (public profile) | doesn't exist | **New follower**<br>"{name} has followed you" |
| Book recommendation | **A new book pick for you**<br>"We think you'll like it!" | **New book recommendation**<br>"You might enjoy {title} by {author}" |

Push `data` payloads won't change for the existing events.

### Still to decide

1. **"New follower" needs public profiles.** Today every follow is a request
   that has to be accepted, and there's no public/private profile setting.
   (`shelfVisibility` only controls who sees the shelf.) Adding this means a new
   profile setting, follows that go through straight away on public profiles,
   and a new `new_follower` notification type. That would be its own API
   change, with its own brief.
2. **Naming the book in the recommendation push.** On 5 Oct the push was
   deliberately changed to *not* name the book, so that long titles wouldn't be
   cut off and opening the notification would reveal the pick. The planned text
   reverses that.

### Text in the in-app list

The list sends `type` and `data`, not ready-made text, so today the app writes
each line itself. Everything the planned text needs is already in `data`
(`commenterName`, `senderName`, `bookTitle`, `bookAuthor`). Until a decision is
made, write the list text to match the "Planned" column above. One option being
considered is for the server to add `title` and `body` to each list item, so
the push and the list always say the same thing. If that's done, it'll be
announced here.
