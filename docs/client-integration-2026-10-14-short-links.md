# Client integration brief: links in posts, comments and reviews, 14 Oct 2026

You can now put web addresses in anything you write: reviews and posts,
comments, group descriptions, the current-read description, group discussions
and shelf notes. Like LinkedIn, each address is shown as a short link on our
own domain (`https://www.kinkane.app/s/7KQ2M9XA`), and tapping it takes you to the
real address.

**Status:** on branch `feat/short-links` in `kinkane-backend`, pushed but not
merged. It isn't live on any environment yet. It needs migration `0082`, and
we'll confirm when it's deployed. Everything is additive, so current app builds
keep working. Until a build makes links tappable, readers see the short link as
plain text.

Full shapes are in the OpenAPI docs at `/docs` (schema `LinkRef`).

---

## Checklist

- [ ] **Everywhere user text is shown:** make each short link tappable using the new `links` array. It works exactly like `mentions` (see below).
- [ ] **On tap:** open `url` in the browser (an in-app browser is fine). Don't open `target`.
- [ ] **Blocked links:** when `blocked` is true, show the span greyed out and don't make it tappable.
- [ ] **Mention notifications and the Mentions list:** also make links in the excerpt tappable, from `excerptLinks` / `links`.
- [ ] **Text inputs:** nothing to do. Send plain text with ordinary addresses in it.

## Sending text

No change. Send plain text exactly as typed. We recognise addresses that start
with `https://`, `http://` or `www.`. We store each one and swap it for a short
link. A bare `example.com` is not linked.

- A full stop, comma or closing bracket straight after an address is left out of the link. `(see https://x.com/a).` links `https://x.com/a`.
- Each text gets at most **5** distinct links. Any more stay plain text.
- **Length limits count each link as its short link (34 characters),** because that's how the text reads. A post, comment or note that fits as typed but would be over the limit with its links shortened gets `400` with `code: "TEXT_TOO_LONG"` and a message to show the reader. This is what guarantees an edit can always send back exactly what was shown.
- Curly quotes, an ellipsis or an emoji typed straight after an address aren't part of the link.
- **Editing round-trips.** Send back exactly the text you were shown, short links included. Each short link stays the same link, and an unchanged resend still isn't marked "Edited".

## Rendering text

Every object that has `mentions` now also has `links`. Where the mentions key
has a prefix, the links key has the same one: `descriptionMentions` /
`descriptionLinks`, `reviewMentions` / `reviewLinks`, `noteMentions` /
`noteLinks`. Mention notification `data` has `excerptLinks` next to
`excerptMentions`.

```json
{
  "body": "Loved it. Interview: https://www.kinkane.app/s/7KQ2M9XA. Thanks @ama_reads",
  "mentions": [{ "userId": 4412, "username": "ama_reads", "start": 64, "length": 10 }],
  "links": [
    {
      "url": "https://www.kinkane.app/s/7KQ2M9XA",
      "target": "https://www.theguardian.com/books/2016/dec/31/homegoing-review",
      "domain": "theguardian.com",
      "blocked": false,
      "start": 21,
      "length": 34
    }
  ]
}
```

- `start` and `length` are UTF-16 offsets, the same as for mentions. Slice the text directly with them.
- **Open `url`.** That counts the tap and lets us switch off a bad link. `target` and `domain` are only for display, for example a small "theguardian.com" label or a link preview.
- **Blocked** (`blocked: true`): `target` and `domain` are null. If someone does open `url`, they get a "This link has been removed" page. A link can be blocked on its own or because its whole domain has been blocked.
- Mentions and links never overlap.

## Questions for the app team

- Should we show the short link as it is, or show the `domain` label in its place? Both work, because the positions tell you which span to replace. We recommend showing the text as it is for now, to match LinkedIn.
