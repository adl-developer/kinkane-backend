# Moderation: report reasons, hidden content, and the admin Reports screen

Backend branch: `feat/moderation-and-blocking` (all moderation and blocking work in one). Needs its
migrations run.

## For the app

### Filing a report: `POST /api/v1/reports`

You can now send the reason the reporter picked as a label. It's optional, on user and group
reports alike:

```json
{
  "reportedUserId": 4412,
  "commentId": 9120,
  "reason": "You all have terrible taste…",
  "reasonCategory": "Harassment"
}
```

- `reasonCategory` is free text, 1–100 characters. You own the list, and moderators see it
  exactly as you send it.
- `reason` is still required: it's the reporter's own words.
- A report can cite at most one of `postId` (a review or post), `commentId` (a comment under a
  post) or `groupCommentId` (a book-club comment). For the Report Review flow on the book page,
  send `postId` with the review author's `reportedUserId`.

### Content a moderator removed

Removed (hidden) posts, reviews and comments are gone for **everyone, their author included**.
There's no flag to handle.

- They're left out of every list and count.
- Opening one by id, editing it, deleting it, liking it or replying to it is a 404, the same as
  for deleted content.
- The author is emailed "Your [post / comment / review] has been removed".
- If a moderator unhides it, it comes back as it was.

### Blacklisted accounts

A blacklisted account is locked out completely:

- **No sign-in.** Login (password, Google, Apple) and token refresh answer `403` with
  `code: "ACCOUNT_SUSPENDED"`. Their sessions are ended. Sign them out and show the suspension.
- **No purchases.** Checkout answers `403 ACCOUNT_SUSPENDED`, both signed in and as a guest using
  the same email address. On the web shop, show the same suspension message at checkout.
- **The access token they still hold** stays valid for up to 15 minutes. During that window,
  community routes answer `403 ACCOUNT_RESTRICTED`. Treat it the same as `ACCOUNT_SUSPENDED`.
- **Everyone else stops seeing them.**
  - Their profile, shelf and follow lists answer 404.
  - Their posts, reviews and comments vanish from feeds, book pages, threads and search.
  - They're left out of group member lists.
  - Nobody can tag or follow them.
- They're emailed "Your account has been blacklisted". If it's lifted, they can sign in again and
  everything comes back, except group ownership (below).
- **Groups they own pass to "Kinkané Admin"** (contactus@kinkane.app), a house account that becomes
  the owner shown on the group page. The former owner stays a hidden member. contactus@kinkane.app
  is emailed the list. Ownership stays with Kinkané Admin if the blacklist is lifted; an admin can
  hand a group back by hand.

### Blacklisted groups

A blacklisted group answers 404 for everyone, owner and members included. That covers opening,
listing, searching, joining, editing and deleting it. Only the owner is emailed. Treat it exactly
like a deleted group.

## For the admin console

All paths are under `/admin/console`.

### The queue: `GET /reports`

- **Tabs:** `?category=user` (User Reports), `group` (Group Reports), `content`
  (Posts & Reviews).
- **Badges:** `pendingByCategory: { user, group, content }`. These are pending counts and stay
  the same whichever tab is open.
- **Summary cards:** `counts: { pending, resolved, dismissed }`. The design's "Resolved" is
  `resolved + dismissed`.
- **Each report has:**
  - `reference`: `R###`, `GR###` or `CR###`. Older reports keep their `R###`.
  - `category`: which tab it belongs to.
  - `reasonCategory`: the chip ("Spam / Unsolicited promotion"), or null.
  - `reason`: the complaint or details text.
  - `cited` on content reports:
    `{ kind: 'review' | 'post' | 'comment' | 'groupComment', id, postId, body, hidden, book: { id, title } }`.
    `kind` is the chip, `book.title` is "on *The Midnight Library*", `body` is "Original review",
    and `hidden` swaps Hide for Unhide.
  - `reportedUser` (the "Content author" on the Posts & Reviews tab), `reportedBy`.
  - `reportedGroup` on group reports: `{ id, name, memberCount, blacklisted }`. `blacklisted`
    swaps Blacklist Group for Unblacklist.

### Actions (each takes the report id; no body)

| Button | Request | Notes |
|---|---|---|
| Blacklist User | `POST /reports/:id/blacklist` | full lockout (see above); emails the user; works on content reports too |
| Hide Review / Post / Comment | `POST /reports/:id/hide` | removes it for everyone, author included; closes every pending report on that content; emails the author |
| Unhide | `POST /reports/:id/unhide` | no email |
| Blacklist Group | `POST /reports/:id/blacklist-group` | closes every pending report on that group; emails the owner only |
| Unblacklist | `POST /reports/:id/unblacklist-group` | no email |
| Dismiss | `POST /reports/:id/dismiss` | unchanged |

Errors:
- **`hide`:** 400 `NOTHING_TO_HIDE` when the report cites nothing, or what it cited has been
  deleted.
- **`blacklist-group`:** 400 `NOT_A_GROUP_REPORT` on a report about a person, and 404 if the
  group has since been deleted.

Each action answers `changed: false` when there was nothing to do, e.g. hiding something
already hidden. That's not an error.

There are no group-type labels ("Book Club"). The design is dropping them, so show the member
count only.

`POST /admin/console/customers/:id/blacklist` behaves the same as Blacklist User, and returns
`sessionsRevoked`.

Every moderation email's appeal button reads "Email to contactus@kinkane.app". It opens a new email
with the subject "Appeal the decision: <the notice's subject>", so appeals arrive saying which
notice they answer.
