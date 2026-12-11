# Client integration brief: account deletion for Google, Apple and Facebook accounts, 23 Oct 2026

People who signed up with Google, Apple or Facebook **can't delete their
account in the app today**. The delete endpoint asks for a password, and these
accounts never set one, so the request fails with a 400. App Store guideline
5.1.1(v) requires in-app deletion for every account, so this is also an App
Review risk.

The server now accepts a **fresh sign-in with the user's provider** in place of
the password. The app needs a "Confirm with Google/Apple/Facebook" step on the
delete-account screen.

**Status:** the server change is on branch `feat/social-account-deletion` in
`kinkane-backend`. It's pushed but not merged or deployed. Password accounts
work exactly as before, so you can ship the app change before or after the
server change goes live.

---

## Checklist (mobile app)

- [ ] On the delete-account screen, pick the confirmation method from `providers` on `GET /api/v1/auth/me` (see "Which confirmation to show").
- [ ] For provider accounts, re-run the provider sign-in and **re-authenticate the Firebase user**. Refreshing the token isn't enough (see "Getting a fresh token").
- [ ] Send `{ "idToken": "..." }` to `DELETE /api/v1/auth/account`.
- [ ] Handle the 401s by asking the user to sign in again, and handle the new 429 (see "Errors").
- [ ] On 200, discard both tokens and sign out of Firebase.

## The endpoint

`DELETE /api/v1/auth/account`, with `Authorization: Bearer <accessToken>`.

The body takes **exactly one** of these. Sending both, or neither, is a 400.

```json
{ "password": "Correct-Horse9" }
```

```json
{ "idToken": "<Firebase ID token>" }
```

The `idToken` is accepted only when:

1. it comes from a sign-in **in the last 5 minutes** (the token's `auth_time`), and
2. it's for a Google/Apple/Facebook account **already linked to this Kinkané account**.

On 200:

```json
{ "message": "Account deleted successfully" }
```

The account is gone at this point. Its shelf, posts, groups it owns and any
subscription are deleted, and Stripe billing is cancelled. A goodbye email is
sent.

## Which confirmation to show

`GET /api/v1/auth/me` returns `providers`, for example `["google.com"]`. There's
no "has password" flag, so choose like this:

| `providers` | Show |
|---|---|
| `[]` | Password field, the same as today |
| `["google.com"]`, `["apple.com"]`, `["facebook.com"]` | One "Confirm with …" button for that provider |
| More than one | One button per provider. Let the user choose. |

An account that has a password **and** a linked provider can confirm either way.
So any time `providers` isn't empty, the provider button always works. Don't show
the password field for these accounts: an account created through Google has no
password, and sending one returns a 400.

The user has to re-sign in with **a provider from that list**. A valid token
from a Google account that isn't linked to this user returns
`401 Incorrect sign-in`.

## Getting a fresh token

This is the part that's easy to get wrong. **`getIdToken(true)` alone won't
work.** Forcing a token refresh gives you a new token, but its `auth_time`
stays at the user's *original* sign-in, so the server returns
`401 Sign in again to confirm this change`.

`auth_time` only updates when the user actually signs in again:

1. Run the provider's native sign-in again (Google Sign-In, Sign in with Apple, Facebook Login) to get a fresh credential.
2. If `FirebaseAuth.currentUser` is set, call `currentUser.reauthenticateWithCredential(credential)`. If it's null (the app only keeps our JWTs), call `signInWithCredential(credential)`.
3. Call `getIdToken()` on the resulting user and send that token.

Do this when the user taps the confirm button, not when the screen opens. If
they then wait more than 5 minutes before confirming, the server will reject
the token.

## Errors

| Status | `error` | What to do |
|---|---|---|
| 400 | `{ "password": ["Provide exactly one of password or idToken"] }` (an object, not a string) | App bug: sent both credentials or neither |
| 400 | `This account uses social login and has no password` | App bug: showed the password field to a provider account |
| 401 | `Incorrect password` | Let the user retry |
| 401 | `Sign in again to confirm this change` | Token too old. Re-run the sign-in and retry. |
| 401 | `Invalid or expired sign-in token` | Re-run the sign-in and retry |
| 401 | `Incorrect sign-in` | They signed in with a provider account that isn't linked. Ask them to use the one they signed up with. |
| 429 | `Too many requests — please try again later` | **New.** Limit is 10 attempts per hour per account. Show the message and don't retry automatically. |

## Same step elsewhere

These endpoints already accept `password` **or** `idToken` with the same
5-minute rule. If you've built the re-sign-in for one of them, reuse it here.
If not, build it once and use it in all four:

- `POST /api/v1/user/subscription/change` (change plan)
- `DELETE /api/v1/groups/:groupId` (delete a group)
- `POST /api/v1/user-books/reset` (clear library). Once branch `fix/library-reset-linked-sign-in` is deployed, it gives the same error messages as account deletion, has its own 10-per-hour limit, and only accepts a token from a linked provider.
- `DELETE /api/v1/auth/account` (this change)
