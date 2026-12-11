# Client integration brief: restock email links, 22 Oct 2026

The email the Kinkané team gets for each restock request now links to the
**admin console's Restock Requests page**, searched to the requested book. It
used to link to the book's page in the shop. For that link to open on the right
book, the console page needs one small change on your side.

**Status:** the server change is on branch `fix/restock-email-links` in
`kinkane-backend`, pushed but not merged. Nothing changes in the API.

---

## Checklist (admin console, website repo)

- [ ] On `/admin/restock-requests`, read `q` from the page URL and start the search box with it.
- [ ] Load the first page already filtered by that value, without waiting for the typing delay.

Until this is done, the link still opens the Restock Requests page, but unfiltered.

## The link

```
{ADMIN_CONSOLE_URL}/restock-requests?q={ISBN}
```

For example: `https://kinkane.app/admin/restock-requests?q=9780593318256`

`q` is the ISBN of the edition requested. The page already sends its search to
`GET /admin/console/restock-requests?q=…`, and the server's search matches ISBN
as well as title, author, and the customer's name and email. So once the box
starts with `q`, the list shows that book's card.

## Suggested change

Two files in `app/admin/(console)/restock-requests/`. This follows the pattern the
admin forgot-password page already uses for `?email=`.

**`RestockRequestsContent.tsx`**: start both the box and the active search from `?q=`.

```tsx
import { useSearchParams } from "next/navigation";

// inside RestockRequestsContent()
const searchParams = useSearchParams();
const initialQuery = (searchParams.get("q") ?? "").trim();
const [query, setQuery] = useState(initialQuery);   // was useState("")
const [search, setSearch] = useState(initialQuery); // was useState("")
```

Starting `search` with the value too (not just `query`) means the first request
is already filtered, instead of loading everything and then refetching after the
search delay.

**`page.tsx`**: wrap the content in `Suspense`, because `useSearchParams` can only
be read in the browser on a static export.

```tsx
import { Suspense } from "react";

<AdminShell title="Restock Requests" icon={<TrendingIcon className="h-4 w-4" />}>
  <Suspense>
    <RestockRequestsContent />
  </Suspense>
</AdminShell>
```

## Other changes to the restock emails (no action needed)

These are server-side and need nothing from you. They're here so the team
knows what the emails now say.

- **Team email:** the ISBN now appears on its own line under the reference:

  ```
  Reference: RR001
  ISBN: 9780593318256
  ```

- **Customer email:** the message now reads *"We've received your request to
  restock this book. We'll be in touch when it's back in stock."* It still links
  to the book's page in the shop (`/books/{id}`).
- **On-screen confirmation:** unchanged. Keep showing "Request sent. We've told
  the Kinkané team you're after the Paperback."
