# Group invites: invite anyone on the app — client brief

**Audience:** whoever builds the "+ Invite" flow in Groups.
**Status:** pushed on `feat/group-invite-anyone` (commit `bc3ff51`), not merged or deployed. No
migration is needed.

All paths are under `/api/v1`, and every call needs a signed-in user
(`Authorization: Bearer <access token>`). The field-by-field contract is in the OpenAPI spec at
`GET /openapi.json` (Swagger UI on the same host), under **Groups**. **If this document and the
spec disagree, the spec is correct**, because it's generated from the running code.

---

## Checklist

- [ ] **Invite results:** handle the new skip reason `not_found`, and stop expecting
      `not_a_friend`. See [§2](#2-what-changed-in-the-response).
- [ ] **Invite picker (optional):** let members search for anyone, not only their friends. See
      [§3](#3-finding-people-who-arent-friends).
- [ ] **Copy:** if the button or screen says "Invite friends", decide whether it should now say
      "Invite people".

---

## 1. What changed

`POST /groups/{groupId}/invites` used to accept only the inviter's friends (an accepted follow in
either direction). Anyone else was skipped. **It now accepts any user on the app.**

Nothing else about the endpoint changed:

- **Who can invite** is the same: any active member, not only the owner. Someone who has been
  invited but hasn't accepted yet still can't invite.
- **The request** is the same: `{ "userIds": [4412, 4413] }`, between 1 and 50 ids.
- **Limits** are the same: 30 requests an hour per user, up to 50 ids each.
- **The invitee is still notified**, and only for invitations this request actually created.

## 2. What changed in the response

The response shape is the same. It's always `201`, even when every id was skipped:

```json
{
  "invited": [4412],
  "skipped": [
    { "userId": 4413, "reason": "already_member" },
    { "userId": 999999, "reason": "not_found" }
  ]
}
```

| `reason` | Meaning | Suggested handling |
|---|---|---|
| `self` | You tried to invite yourself | Shouldn't happen from the UI; ignore |
| `not_found` | **New.** No account has that id (for example, it was deleted) | Drop the person from the list quietly |
| `already_member` | They're already in the group | Show them as a member |
| `already_invited` | They already have an invitation waiting | Show them as invited |
| ~~`not_a_friend`~~ | **Removed.** Never returned any more | Delete any handling for it |

## 3. Finding people who aren't friends

The current picker uses `GET /groups/{groupId}/invitable-friends`. **That endpoint hasn't
changed.** It still lists only your friends who aren't in the group and haven't been invited. It's
still the right source for the "friends" part of the picker.

To let members invite people beyond their friends, search all users with the existing community
search:

```
GET /community/search?q=theo&filter=users&limit=20&offset=0
```

Each user result carries `id`, `name` and `photoUrl`. Pass the chosen `id`s to
`POST /groups/{groupId}/invites`.

One difference to plan for: **community search doesn't know about the group.** Unlike
`invitable-friends`, it also returns people who are already members or already invited. Either:

- send them anyway, and use `already_member` / `already_invited` in the response to update the
  row, or
- grey them out using the member list you already have from `GET /groups/{groupId}/members`.

## 4. Testing

1. Pick two accounts that **don't** follow each other. Put account A in a group.
2. As A, `POST /groups/{groupId}/invites` with B's id. Expect `201` with B in `invited`.
   Before this change, B came back in `skipped` as `not_a_friend`.
3. As B, check that the invitation notification arrived, then
   `POST /groups/{groupId}/invites/accept`.
4. As A, invite an id that doesn't exist (for example `999999`). Expect `201` with
   `{ "userId": 999999, "reason": "not_found" }` in `skipped`.
