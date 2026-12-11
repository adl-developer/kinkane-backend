# Admin console: Membership column on Customers

**Endpoint:** `GET /admin/console/customers` (no change to the request)

Each customer in `customers[]` now has a `membership` field:

| Value   | Show as     | Meaning                                                                 |
|---------|-------------|-------------------------------------------------------------------------|
| `trial` | Trial       | Free trial still running                                                |
| `plus`  | Plus Plan   | Paying for Plus (includes a failed renewal still being retried, and a cancellation that only takes effect at the end of the period) |
| `free`  | Free Plan   | Everyone else, including a trial that has just run out                  |

**What to build:** a **Membership** column in the Customers table, placed directly **before Orders**, showing the label from the "Show as" column.

**Export:** `GET /admin/console/customers/export` already includes a Membership column (before Orders) with these labels. No work is needed on your side.

Not included: a membership filter, and membership counts on the stat cards. Ask if you need either.
