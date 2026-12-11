# Admin console: forgotten password and session sign-out — client brief

**Audience:** whoever builds the admin console's sign-in and account screens.
**Status:** pushed on `feat/admin-password-reset` (commits `19a73ca`, `e49b983`) in
`kinkane-backend`. It isn't merged or deployed, and it needs two migrations (0077, 0078). We'll
confirm when it's live.

All paths are under `/admin/console`, not `/api/v1`. The field-by-field contract is in the OpenAPI
spec (`/docs`), under **Admin Console**. **If this document and the spec disagree, the spec is
correct**, because it's generated from the running code.

---

## Checklist

- [ ] **Change password — must ship with the deploy:** after a successful change, save the
      `token` from the response in place of the current one. See [§3](#3-change-password-now-returns-a-new-session).
- [ ] **Sign-in screen:** add a "Forgot password?" link to a screen that asks for an email address.
      See [§1](#1-asking-for-a-reset-link).
- [ ] **New page at `/reset-password`:** reads `token` from the URL, asks for a new password, and
      sends both to the server. See [§2](#2-the-reset-password-page).
- [ ] **Any `401` with `code: "INVALID_TOKEN"`:** treat it as a signed-out session and go to
      sign-in. See [§4](#4-sessions-now-end-when-the-password-changes).
- [ ] **Tell us the console's address** if it isn't `https://kinkane.app/admin`. See [§5](#5-where-the-email-link-points).

---

## 1. Asking for a reset link

An admin who has forgotten their password can now reset it by email. Previously, someone with
server access had to do it for them.

```
POST /admin/console/auth/forgot-password
{ "email": "ama@kinkane.app" }

→ 200 { "sent": true }
```

No session is needed.

**The answer is always the same**, whether or not the address belongs to an admin. That's on
purpose: the form mustn't reveal which addresses are staff. So the confirmation copy shouldn't
promise that an email was sent. Something like:

> If that address belongs to an admin account, we've sent you a link to reset your password. It
> expires in 30 minutes.

What happens behind the scenes:

- An active admin gets an email with a link to `<console>/reset-password?token=…`.
- A disabled admin gets nothing.
- The link works once and lasts **30 minutes**.
- **Asking again cancels the previous link.** If an admin asks twice, only the newer email works.
  Worth saying near the "send again" button.

| Response | Meaning | Suggested handling |
|---|---|---|
| `200 { "sent": true }` | Accepted | Show the confirmation above |
| `400 { "error": { "email": [...] } }` | Not a valid email address | Inline error on the field |
| `429` | Too many requests: over 3 an hour for this address, or 10 an hour from this IP | "Too many attempts, try again later" |

## 2. The reset-password page

The emailed link opens `<console>/reset-password?token=<64 hex characters>`. The page should:

1. Read `token` from the query string. If it's missing, show the "link not valid" state below.
2. Ask for the new password, ideally twice, with the check done in the browser. The server only
   receives one.
3. Send:

```
POST /admin/console/auth/reset-password
{ "token": "<from the URL>", "newPassword": "<at least 12 characters>" }

→ 200 { "reset": true }
```

No session is needed. **It does not sign the admin in.** On success, show "Password changed" and
send them to sign-in with their new password.

| Response | Meaning | Suggested handling |
|---|---|---|
| `200 { "reset": true }` | Done | Confirmation, then go to sign-in |
| `400` with `code: "INVALID_RESET_TOKEN"` | The link is unknown, expired, already used, replaced by a newer one, or the account is disabled | "This link has expired or already been used", plus a button back to §1 |
| `400 { "error": { "newPassword": [...] } }` | Under 12 characters (or over 200) | Inline error on the field |
| `429` | Over 10 attempts an hour from this IP | "Too many attempts, try again later" |

The two `400`s have different shapes. A field error has `error` as an object keyed by field name.
The link error has `error` as a string, plus `code`. Check for `code` first.

The 12-character minimum is the same as for change-password. Showing it before the admin submits
saves a round trip.

## 3. Change password now returns a new session

**This is the one change that affects the console as it is today.**

```
POST /admin/console/auth/change-password
Authorization: Bearer <current token>
{ "currentPassword": "...", "newPassword": "..." }

→ 200 {
  "changed": true,
  "token": "eyJhbGciOiJIUzI1NiIs…",
  "expiresIn": 43200,
  "admin": { "id": 1, "name": "Ama Boateng", "email": "ama@kinkane.app" }
}
```

Changing a password now signs out **every** session for that admin, **including the one that made
the call**. The response carries a fresh session in the same shape as login. **Store the new
`token` and use it from then on.**

If the console keeps the old token, the admin's next action gets a `401` and they have to sign in
again. Nothing breaks, but it's confusing straight after a successful change. Ideally this ships
at the same time as the server change.

Errors are unchanged. A wrong current password is `401` with `code: "INVALID_CREDENTIALS"`, and a
new password identical to the current one is `400` with `code: "PASSWORD_UNCHANGED"`.

## 4. Sessions now end when the password changes

A console session used to last its full 12 hours whatever happened to the password. Now, once an
admin's password changes, every session issued before the change is refused. This applies to
every way a password can change: a reset, change-password, or the server-side `admin:create`
script. If someone else had a session, for example on a laptop left signed in, resetting the
password now removes it.

On any endpoint that needs a session, including `GET /auth/me`, a token like that gets:

```
401 { "error": "Invalid or expired session", "code": "INVALID_TOKEN" }
```

That's the same response as an expired token. If the console already sends people to sign-in on
that, there's nothing to do. If it doesn't yet, it should: clear the stored token and go to
sign-in, ideally remembering the page they were on.

## 5. Where the email link points

The server builds the link from the `ADMIN_CONSOLE_URL` setting. **If it isn't set, it uses
`https://kinkane.app/admin`**, so the link is `https://kinkane.app/admin/reset-password?token=…`.

We had to guess that address. If the console is served anywhere else, or the page lives on a
different path, tell us and we'll set it before deploying. In local development, the server
builds the link from its own `APP_URL` (or `ADMIN_CONSOLE_URL`), so point those at your local
console to test the email end to end.

---

## Not in this change

- **No "your password was changed" email.** The admin isn't notified after a reset or change.
- **No "sign out everywhere" button.** Sessions only end when the password changes. Disabling
  the account is still the way to cut someone off without a password change.
- **Reset doesn't sign the admin in.** They sign in with the new password as normal afterwards.
