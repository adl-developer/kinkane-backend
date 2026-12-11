# Client integration brief: restock requests, 19 Oct 2026

Customers can now press **Request Restock** on an out-of-stock book, on the
website and in the app. Each request is saved and appears in a new **Restock
Requests** screen in the admin console, with a sidebar badge and an entry in the
admin bell. The team also gets an email for every request, and the customer gets
a short confirmation email. The admin arranges the restock and contacts the
customer themselves. Nothing about that is automatic.

Designs: Kinkané Web eCommerce Figma, Web › "Out of stock" (book page, form and
confirmation) and Admin › "Request restock" (console screen).

**Status:** on branch `feat/restock-requests` in `kinkane-backend`, pushed but
not merged. It isn't live on any environment yet. It needs migration `0087`, and
we'll confirm when it's deployed. Everything is additive, so current builds keep
working. Until then the new routes return 404.

Full shapes are in the OpenAPI docs at `/docs` (tags *Support* and *Admin Console*).
The Postman collections **Kinkane Commerce** and **Kinkane Admin Console** each
have a "Restock requests" folder.

---

## Checklist

**Website and app (book page)**

- [ ] Show **Request Restock** next to a greyed-out **Out of Stock** button when the selected edition has `availableQuantity: 0`.
- [ ] Don't show it for books that can be ordered (`availableQuantity` above 0), including supplied-to-order titles.
- [ ] Signed out, or a web-shop guest account: show the optional name and email form.
- [ ] Signed in to a real account: skip the form and send `{}` with the token.
- [ ] On `201`: show the confirmation (wording below). On `409`: hide the button.

**Admin console**

- [ ] New **Restock Requests** screen: cards, counters, tabs, search, Export.
- [ ] Per-person **Mark fulfilled**, plus **Undo** and **Fulfil all** on a card.
- [ ] Sidebar badge from `restockRequests` in `GET /admin/console/badges`.
- [ ] Bell: handle the new type `restock_requested` (link it to the Restock Requests screen).
- [ ] Read `q` from the page URL, so `/admin/restock-requests?q=<ISBN>` (the link in the team email) opens with the search filled in. Done on branch `feat/admin-restock-search-param` in the website repo.

---

## Customer: send a request

```
POST /api/v1/books/{bookId}/restock-requests
```

Public. Send the customer's token when you have one.

`bookId` is the **edition** being viewed, so the selected format's book id. The
paperback and hardback of a title are separate requests.

```json
{
  "name": "Amara Diallo",
  "email": "amara.diallo@email.com"
}
```

- Both fields are optional. An empty string counts as not given, so a guest can leave both blank.
- A customer signed in to a real account can send `{}`. We file the request under their account's name and email.
- **Web-shop guest accounts** (the silent "Guest" sign-ups) don't have real contact details, so show them the form like anyone signed out.
- `website` is a honeypot, as on the contact form. Hide it and leave it empty.

**Success:** `201`

```json
{ "requested": true }
```

**Errors:**

| Status | `code` | When | What to do |
|---|---|---|---|
| 400 | | Invalid email or book id | Show the field error |
| 404 | `BOOK_NOT_FOUND` | No such book, or it has been withdrawn | |
| 409 | `IN_STOCK` | The edition can be ordered now (in stock, or supplied to order) | Hide the button and enable Add to cart |
| 409 | `UNAVAILABLE` | Out of print, cancelled, not yet published, postponed, or refer to publisher | Hide the button |
| 409 | `NOT_FOR_SALE` | The book has no price | Hide the button |
| 409 | `MARKET_RESTRICTED` | The book can't be sold in the customer's country | Hide the button |
| 429 | | More than 20 requests an hour from one IP | Ask them to try again later |

Every press is stored. There's no "already requested" state to read back, so the
customer can request again; repeat requests show the admin there's demand.

### Emails

The server sends these; there's nothing for the website or app to do.

- **To the team** (from and to contactus@kinkane.app): who asked, with name and email if given, otherwise "A customer"; the book's cover, title and author; "Please contact your publisher to request restocking of the book."; the reference and ISBN; and a link to `/admin/restock-requests?q=<ISBN>`.
- **To the customer** (from no-reply@kinkane.app), when there's an address, either typed in the form or from a signed-in account: a confirmation with the book and a link to its page, saying "We've received your request to restock this book. We'll be in touch when it's back in stock." At most 3 a day go to one address. Requests past that are still saved.

### Confirmation wording

Nobody tells the customer automatically when the book is back, so don't promise a notification. Use:

> Request sent. We've told the Kinkané team you're after the Paperback.

Replace "Paperback" with the format of the edition they requested.

---

## Admin console

All under `/admin/console`, with the admin token.

### List: `GET /restock-requests`

| Query | Values |
|---|---|
| `status` | `all` (default), `pending`, `fulfilled`: the tabs |
| `q` | Searches title, author, ISBN, and customer name or email |
| `limit` | Cards per page, 1–100, default 20 |
| `offset` | Cards to skip |

```json
{
  "cards": [
    {
      "book": {
        "id": 812,
        "title": "Wandering Stars",
        "author": "Tommy Orange",
        "isbn13": "9780593318256",
        "coverUrl": "https://res.cloudinary.com/.../cover.jpg",
        "format": "Paperback"
      },
      "requestCount": 2,
      "pendingCount": 1,
      "requests": [
        {
          "id": 6,
          "reference": "RR006",
          "name": null,
          "email": null,
          "anonymous": true,
          "userId": null,
          "status": "pending",
          "requestedAt": "2026-09-26T10:14:03.000Z",
          "fulfilledAt": null
        },
        {
          "id": 1,
          "reference": "RR001",
          "name": "Amara Diallo",
          "email": "amara.diallo@email.com",
          "anonymous": false,
          "userId": 4412,
          "status": "fulfilled",
          "requestedAt": "2026-09-20T08:02:41.000Z",
          "fulfilledAt": "2026-09-22T15:30:00.000Z"
        }
      ]
    }
  ],
  "totalRequests": 2,
  "totalCards": 1,
  "counts": { "total": 2, "pending": 1, "fulfilled": 1 }
}
```

How it maps to the design:

- **One card per edition (ISBN).** The paperback and hardback of a title are separate cards.
- **Order:** cards by newest request first, and requests within a card newest first.
- **Paging is by card**, so one book's requests are never split across pages. Use `totalCards` for paging.
- `format` is the card's badge: `Paperback`, `Hardcover`, the full format name for anything else, or `null`.
- `requestCount` is the "1 request" label. It counts only requests matching the current tab and search.
- `pendingCount`: show **Fulfil all** only when it's above 0.
- `totalRequests` is the "6 requests" label beside the tabs.
- `counts` drives the three counters and the tab labels ("Pending (5)"). It follows the search but **not** the tab, so the numbers don't change when you switch tabs.
- A null `name` shows as *Anonymous*. A null `email` shows as *No contact details provided*.
- `reference` is the "RR001" under each person's name.

### Export: `GET /restock-requests/export`

Takes the same `status` and `q` as the list and downloads a CSV of what's on
screen, one row per request. Columns: Reference, Requested, Title, Author,
Format, ISBN, Customer, Email, Signed in, Status, Fulfilled. Exports stop at
5,000 rows. Past that, the filename becomes `…-FIRST-5000-OF-<total>.csv`.

### Mark fulfilled: `POST /restock-requests/{id}/fulfil`

```json
{ "id": 2, "status": "fulfilled", "fulfilledAt": "2026-10-19T17:55:12.402Z" }
```

This only changes the request's status and records which admin did it and when.
Nothing is ordered from Gardners and the customer isn't contacted; the admin
does both themselves. A second click returns the same result with the original time.

### Undo: `POST /restock-requests/{id}/reopen`

```json
{ "id": 2, "status": "pending", "fulfilledAt": null }
```

### Fulfil all on a card: `POST /restock-requests/books/{bookId}/fulfil`

`bookId` is the card's `book.id`.

```json
{ "bookId": 812, "fulfilledIds": [6, 9, 14] }
```

`fulfilledIds` lists what changed, so each one can be undone with `reopen`. It's
`[]` when the card had nothing pending.

### Badge: `GET /badges`

Now includes the number of pending restock requests:

```json
{ "orders": 1, "reports": 3, "unreadNotifications": 4, "restockRequests": 5 }
```

### Bell: `GET /notifications`

New type `restock_requested`:

```json
{
  "id": 57,
  "type": "restock_requested",
  "title": "New restock request",
  "body": "A customer asked for Wandering Stars (Paperback) to be restocked.",
  "orderId": null,
  "userId": 4412,
  "reportId": null,
  "read": false,
  "createdAt": "2026-10-19T17:41:08.120Z"
}
```

The bell names the book, never the customer, because anyone can send a request.
The customer's details are on the Restock Requests screen.

### Admin errors

| Status | When |
|---|---|
| 400 | Unknown `status`, `limit` over 100, or an id that isn't a positive whole number |
| 401 | No admin token, or an expired one |
| 404 | No restock request with that id |

---

## Not in this release

- **"Your cart has changed".** Removing a book from a cart when it runs out, with a pop-up and an in-app notification, is a separate change that hasn't been built yet.
