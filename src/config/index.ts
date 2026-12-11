import * as dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().default(3000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),

  // Minimum log level that gets written. Left unset, the logger keeps debug in
  // development and starts at info everywhere else (see lib/logger).
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).optional(),

  // Attach every request's body, query and route params to its log line.
  //
  // Unset, it follows NODE_ENV: on in development, off everywhere else. Set it
  // explicitly to override in either direction — `true` to debug a live
  // integration, `false` to quieten a noisy local run.
  //
  // Off by default outside development on purpose. The scrubber hides the
  // fields it can name (see lib/log-scrubber), but a body is caller-controlled
  // and the next endpoint to take a secret under a name nobody added to that
  // list writes it to the log in the clear. In development that is a bug to
  // fix; in production it is a disclosure in a log aggregator with a much
  // longer retention than anyone's memory of having turned this on.
  LOG_REQUEST_PAYLOADS: z
    .enum(['true', 'false'])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === 'true')),

  DATABASE_URL: z.string().url(),
  // Caps every statement on the app's pool; 0 disables. Without it, slow searches overlapped
  // under load and ran for 3–6 minutes each, pinning the DB CPU (2026-11-27).
  DATABASE_STATEMENT_TIMEOUT_MS: z.coerce.number().int().min(0).default(30000),
  REDIS_URL: z.string().url(),

  JWT_ACCESS_SECRET: z.string().min(32),
  // Signs admin-console sessions. Kept separate from the customer secret on
  // purpose: an app token must never verify against the admin console, and
  // rotating one must not sign every customer out. Optional so the app boots
  // without it — the console then refuses every login rather than falling back
  // to the customer secret, which would be the dangerous default.
  ADMIN_JWT_SECRET: z.string().min(32).optional(),
  // ── First admin, for an environment with no shell ──────────────────────────
  // Set both and the server creates that admin on boot — but ONLY while the
  // admins table is empty, so it cannot resurrect a deleted account or quietly
  // reset a live one. Remove them once you have signed in.
  //
  // Deliberately not a hardcoded default. A credential committed to the repo is
  // a published credential: it is in the git history, it is guessable from the
  // product name, and it is attached to an account that can suspend customers
  // and export the customer list. These come from the environment, where the
  // rest of the secrets already live.
  ADMIN_BOOTSTRAP_EMAIL: z.string().email().optional(),
  ADMIN_BOOTSTRAP_PASSWORD: z.string().min(8).optional(),
  // 12 hours: a working day, so a session survives one but not a weekend. There
  // is no refresh token — signing back in is cheap, and a long-lived refresh
  // credential for an account that can export the customer list is not worth it.
  ADMIN_TOKEN_TTL: z.coerce.number().default(43200),
  JWT_REFRESH_SECRET: z.string().min(32),

  ACCESS_TOKEN_TTL: z.coerce.number().default(900),        // 15 min
  REFRESH_TOKEN_TTL: z.coerce.number().default(2592000),   // 30 days

  // Firebase Admin credentials. Supply EITHER the whole service-account JSON
  // base64-encoded in FIREBASE_SERVICE_ACCOUNT_B64 (preferred — see below), or
  // the three individual fields. All are optional here because the schema
  // can't express "one of these two sets"; `resolveFirebaseCredentials()`
  // below enforces that exactly one complete set is present.
  //
  // Prefer the base64 form in any dashboard-configured environment. A PEM
  // private key pasted into a web form loses to quoting and newline mangling
  // (Render stores the value verbatim, so surrounding quotes become part of
  // the string) and surfaces only as an opaque OpenSSL "DECODER routines::
  // unsupported" error at startup. Base64 has no characters a form can mangle.
  //   base64 -i serviceAccountKey.json
  FIREBASE_SERVICE_ACCOUNT_B64: z.string().min(1).optional(),
  FIREBASE_PROJECT_ID: z.string().min(1).optional(),
  FIREBASE_CLIENT_EMAIL: z.string().email().optional(),
  FIREBASE_PRIVATE_KEY: z.string().min(1).optional(),

  GEMINI_API_KEY: z.string().min(1),
  // Must match the model used by onix_ingester to embed books (default: text-embedding-004)
  GEMINI_EMBEDDING_MODEL: z.string().default('text-embedding-004'),
  GEMINI_FLASH_MODEL: z.string().default('gemini-2.5-flash-lite'),
  // Used only if the primary flash model fails after exhausting retries (e.g.
  // deprecated/unavailable) — never used for embeddings, which must stay in
  // the same vector space as the books already indexed.
  GEMINI_FLASH_MODEL_FALLBACK: z.string().default('gemini-2.5-flash'),

  // How long a guest session lives before the cleanup cron removes it.
  // Default: 24 * 3 = 72 hours (3 days). Set to e.g. 168 for a full week.
  GUEST_SESSION_TTL_HOURS: z.coerce.number().int().min(1).default(72),

  // ── Recommendation retrieval ────────────────────────────────────────────────
  // Master switch for per-field weighting. Off by default so this ships dark:
  // with it unset the search builds its vector exactly the way it did before
  // weighting existed — one embedding of the combined preference paragraph —
  // and the weights below are inert. Mirrors GATING_ENABLED above.
  //
  // Off is not the same as every weight at 100. Combining four separately
  // embedded fields produces a centroid, which is a different vector from one
  // embedding of the same words joined together, so turning this on changes
  // what readers get even before anyone tunes a number.
  RECO_WEIGHTING_ENABLED: z
    .string()
    .default('false')
    .transform((v) => v === 'true'),

  // Builds the liked-books lane from the stored embeddings of those books
  // instead of from an embedding of their titles.
  //
  // The titles version is what shipped: the lane text reads `Books I have
  // enjoyed: "Title" by Author; ...`, and Gemini embeds that sentence. For a
  // book the model knows well that lands somewhere sensible; for most of the
  // catalogue it is an embedding of a proper noun, which carries almost none
  // of what the book is actually like. Meanwhile every book already has an
  // embedding built at ingest from its title, subtitle, author, subjects and
  // description (onix_ingester buildBookText) — the same 768-dimension space
  // the search runs in, and the thing the lane was always trying to describe.
  //
  // Only has an effect when RECO_WEIGHTING_ENABLED is on: without weighting
  // there are no lanes, just the one combined paragraph.
  RECO_BOOKS_FROM_EMBEDDINGS: z
    .string()
    .default('false')
    .transform((v) => v === 'true'),

  // What share of the search each preference field gets, as a percentage.
  //
  // THESE MUST TOTAL EXACTLY 100. The five values are a budget, not a set of
  // independent dials: the boot check below refuses to start otherwise, because
  // a set of percentages that does not add up is a number nobody can read off
  // the file and trust. Giving one field more means taking it from another.
  //
  // Each field is embedded on its own and the results are combined as a
  // weighted sum (see lib/vector.ts). Before this existed, a field's influence
  // was however many characters it contributed to one concatenated paragraph —
  // so liked books, which carry full titles and author names, drowned out
  // genres and feelings without anyone choosing that.
  //
  // What the maths actually consumes is the RATIO between these numbers; the
  // combined vector is normalised at the end and cosine distance ignores
  // magnitude, so 60/20/20 and 30/10/10 would search identically. The total is
  // pinned at 100 so that what is written here is the same number the design
  // document argues about, rather than a scaled version of it somebody has to
  // convert before they can check the two agree. That traceability is the
  // whole point of the constraint — it buys nothing mathematically.
  //
  // Read them as shares of influence only loosely. The lanes overlap (mood and
  // liked books often point into the same region of the space), so 30% is "this
  // pulls about half as hard as a 60% lane", not "this decides 30% of the
  // result".
  //
  // 0 removes a field from the search completely — its clause is never even
  // sent to Gemini, so it costs nothing rather than counting a little.
  //
  // The defaults are the previous relative weights (100/100/100/40/0) expressed
  // as shares, so an environment that enables weighting without choosing a
  // split gets what it always got: the three positive fields pulling equally,
  // dislikes pulling less.
  RECO_WEIGHT_GENRES: z.coerce.number().int().min(0).max(100).default(29),
  RECO_WEIGHT_BOOKS: z.coerce.number().int().min(0).max(100).default(29),
  RECO_WEIGHT_FEELINGS: z.coerce.number().int().min(0).max(100).default(29),
  // Applied as a NEGATIVE coefficient: this is how hard the search is pushed
  // away from what the reader rejected, not towards it. Its share still counts
  // towards the 100 — it is part of the budget, just pointed the other way.
  RECO_WEIGHT_DISLIKES: z.coerce.number().int().min(0).max(100).default(13),
  // Reader-selected book tags. Defaults to 0 because the field does not exist
  // yet — the lane is wired up and inert. Enabling tags later means taking
  // share from the other four, since the total is fixed.
  RECO_WEIGHT_TAGS: z.coerce.number().int().min(0).max(100).default(0),

  // Cosine distance cutoffs for the candidate search. pgvector's <=> returns
  // 0 (identical) to 2 (opposite), so both accept that full range.
  //
  // SIMILARITY_MAX decides which books count as strict matches and get the
  // best-edition scoring. BACKFILL_MAX no longer bounds the search: past the
  // strict tier the list fills with the next-nearest books at any distance, so
  // it only labels the backfill/reach split in the logs.
  //
  // Worth re-tuning after changing any weight above. A weighted sum is a
  // centroid, not the embedding of one coherent sentence: when lanes point in
  // different directions the combined vector sits further from everything, so
  // a cutoff calibrated against the old single-paragraph vectors admits fewer
  // strict matches and pushes more of the list into backfill.
  RECO_SIMILARITY_MAX: z.coerce.number().min(0).max(2).default(0.5),
  RECO_BACKFILL_MAX: z.coerce.number().min(0).max(2).default(0.7),

  // How many results the client gets, and how large a pool the candidate pass
  // fetches to find them. The pool is paid for in latency, not just memory:
  // measured against the live catalogue, 300 rows return in ~800ms and 1000 in
  // ~5-18s, because the iterative index scan works towards the LIMIT.
  RECO_TARGET_RESULTS: z.coerce.number().int().min(1).max(250).default(50),
  // Capped at 500 deliberately, well below anything pgvector would refuse: the
  // ceiling exists to stop an environment change re-introducing the 5-18s
  // search that the 1000-row pool produced. Raising it is a code change, so it
  // goes through review with those measurements in front of someone.
  RECO_FETCH_POOL: z.coerce.number().int().min(50).max(500).default(300),

  RESEND_API_KEY: z.string().min(1),
  EMAIL_FROM: z.string().email().default('hello@kinkane.app'),
  // Where the Contact Us form delivers. Defaults to the From address so the
  // form still works before anyone sets up a dedicated support mailbox — it
  // just means support mail arrives wherever hello@ goes.
  SUPPORT_INBOX: z.string().email().optional(),
  // Where restock requests are emailed, one email per request. Its own setting
  // rather than SUPPORT_INBOX, so restock mail can be routed separately later
  // without moving contact-form mail with it.
  RESTOCK_INBOX: z.string().email().default('contactus@kinkane.app'),
  // Where a new report (a user, a post or comment, a group) is emailed, one
  // email per report. Its own setting for the same reason as RESTOCK_INBOX.
  REPORTS_INBOX: z.string().email().default('contactus@kinkane.app'),
  // The sender for emails *to staff* (today, the restock notification). Customer
  // emails keep EMAIL_FROM. Must be on the domain verified with Resend.
  EMAIL_CONTACT_FROM: z.string().email().default('contactus@kinkane.app'),
  EMAIL_FROM_NAME: z.string().default('Kinkané'),

  // Base client URL, and the single source of truth for every user-facing link
  // this server builds: email CTAs, password reset, Stripe return URLs, and
  // referral links. Links meant to open the mobile app go through `appLink()`
  // (lib/app-link), which puts them under `APP_URL/redirect/...`.
  //
  // Kinkané lives on **kinkane.app**, not .com. Anything that hardcodes a
  // domain instead of reading this is a bug — it will keep pointing at the old
  // host no matter what the environment says, and it will not fail loudly, it
  // will just send users somewhere wrong.
  APP_URL: z.string().url().default('https://kinkane.app'),

  // The prefix every short link in user-written text is shown under, e.g.
  // `https://www.kinkane.app/s` (lib/link-text). The web host has to forward
  // `/s/:code` to this server for that to work. Unset, links fall back to
  // `APP_URL/l`, served by this server directly. Stored text holds tokens, not
  // links, so changing this changes every existing post's links at once.
  SHORT_LINK_URL: z.string().url().optional(),

  // Where the admin console is served. Only used to build the link in an admin
  // password-reset email, which lands on `<this>/reset-password?token=...`.
  // Defaults to `APP_URL/admin`; set it if the console lives elsewhere.
  ADMIN_CONSOLE_URL: z.string().url().optional(),

  // Secret token for accessing the Bull Board admin dashboard (/admin/queues).
  // Must be at least 32 characters. Generate with: openssl rand -hex 32
  ADMIN_TOKEN: z.string().min(32),

  // Password for the interactive API documentation at /docs. Optional, and
  // that is the security control: when it is unset the docs are not mounted at
  // all, so a deployment that never configured one does not quietly publish a
  // browsable, executable map of the whole API. Set it deliberately.
  //
  // Minimum 12 characters — this guards a UI whose "Try it out" button issues
  // real requests against whatever DATABASE_URL this process is pointed at.
  // Generate with: openssl rand -base64 24
  SWAGGER_PASSWORD: z.string().min(12).optional(),

  // How long a /docs sign-in lasts before the password is asked for again.
  SWAGGER_SESSION_TTL_HOURS: z.coerce.number().int().min(1).max(720).default(8),

  // Secret used to sign one-way unsubscribe tokens embedded in email footers.
  // Must be at least 32 characters. Generate with: openssl rand -hex 32
  UNSUBSCRIBE_SECRET: z.string().min(32),

  // Cloudinary cloud name — used to validate that uploaded photo URLs belong
  // to this project's Cloudinary account, not an arbitrary third-party account.
  CLOUDINARY_CLOUD_NAME: z.string().min(1),

  // Cloudinary API credentials — used only to sign upload requests
  // (POST /uploads/signature). Optional so the server still boots without them;
  // that one route answers 503 CLOUDINARY_NOT_CONFIGURED until they are set.
  CLOUDINARY_API_KEY: z.string().min(1).optional(),
  CLOUDINARY_API_SECRET: z.string().min(1).optional(),

  // Top-level folder every signed upload lands under. Give each environment its
  // own (e.g. "kinkane-dev") when they share a cloud: profile and group photos
  // use fixed public IDs, so dev user 5 would otherwise overwrite prod user 5.
  CLOUDINARY_UPLOAD_ROOT: z
    .string()
    .regex(/^[a-z0-9][a-z0-9_-]*$/i, 'CLOUDINARY_UPLOAD_ROOT must be a single folder name')
    .default('kinkane'),

  // When true, a stored photo URL must be one the server signed for that user or
  // group. Off by default so app builds still uploading through the unsigned
  // preset keep working; turn on once every supported client uses signed uploads.
  CLOUDINARY_REQUIRE_SIGNED_UPLOADS: z
    .string()
    .default('false')
    .transform((v) => v === 'true'),

  // Stripe — payments for Kinkané Plus.
  // All optional so the server still boots without them: local development,
  // CI and the existing deployment predate payments, and a missing key should
  // fail the one route that needs it with a clear message rather than taking
  // the whole process down at startup. `assertStripeConfigured()` in
  // src/lib/stripe.ts is what enforces their presence at the point of use.
  STRIPE_SECRET_KEY: z.string().min(1).optional(),
  STRIPE_WEBHOOK_SECRET: z.string().min(1).optional(),
  STRIPE_PRICE_PLUS_MONTHLY: z.string().min(1).optional(),
  STRIPE_PRICE_PLUS_ANNUAL: z.string().min(1).optional(),
  STRIPE_PRICE_PLUS_MONTHLY_FOUNDING: z.string().min(1).optional(),
  STRIPE_PRICE_PLUS_ANNUAL_FOUNDING: z.string().min(1).optional(),
  // Every account gets founding pricing for its first N months after sign-up;
  // the first renewal after that bills the standard price. 0 switches the
  // offer off for new subscriptions.
  FOUNDING_PERIOD_MONTHS: z.coerce.number().int().min(0).default(3),
  // Legacy: the launch-wide window that applied before founding pricing became
  // per-account. Only read for subscriptions bought under that rule (they carry
  // no founding end date of their own) — they keep founding pricing until this
  // date, then roll onto standard at their next renewal.
  FOUNDING_OFFER_ENDS_AT: z.coerce.date().optional(),
  // Where Stripe returns the user after checkout. Default to the app URL so a
  // minimal config still works end to end.
  STRIPE_CHECKOUT_SUCCESS_URL: z.string().url().optional(),
  STRIPE_CHECKOUT_CANCEL_URL: z.string().url().optional(),

  // Apple In-App Purchase — Kinkané Plus bought inside the iOS app.
  // Optional for the same reason as Stripe: without them the Apple routes
  // answer 503 and everything else works. The key is an App Store Connect
  // "In-App Purchase" key (.p8); paste its contents with newlines as \n.
  APPLE_IAP_ISSUER_ID: z.string().min(1).optional(),
  APPLE_IAP_KEY_ID: z.string().min(1).optional(),
  APPLE_IAP_PRIVATE_KEY: z.string().min(1).optional(),
  APPLE_BUNDLE_ID: z.string().min(1).optional(),
  APPLE_PRODUCT_PLUS_MONTHLY: z.string().min(1).optional(),
  APPLE_PRODUCT_PLUS_ANNUAL: z.string().min(1).optional(),
  // Founding Member products — the App Store's equivalent of the founding
  // Stripe prices (App Store Connect calls them "Early"). Optional: unset or
  // blank, only the two standard products unlock Plus. Blank is treated as
  // unset so clearing the value in a dashboard switches them off rather than
  // failing the boot.
  APPLE_PRODUCT_PLUS_MONTHLY_FOUNDING: z.preprocess(
    (v) => (v === '' ? undefined : v),
    z.string().min(1).optional(),
  ),
  APPLE_PRODUCT_PLUS_ANNUAL_FOUNDING: z.preprocess(
    (v) => (v === '' ? undefined : v),
    z.string().min(1).optional(),
  ),
  // Sandbox purchases cost nothing, but App Review tests against the
  // production server with sandbox accounts, so they must be accepted there.
  // Sandbox accounts are only creatable by the team, and TestFlight builds use
  // them, so the exposure is testers getting Plus — set false to refuse.
  APPLE_IAP_ALLOW_SANDBOX: z
    .enum(['true', 'false'])
    .default('true')
    .transform((v) => v === 'true'),

  // ── Referrals & the "Around the World" competition ─────────────────────────
  // Marketing video linked from every invite. Placeholder default until the
  // real video exists — it is an env var precisely so swapping it needs no
  // deploy.
  REFERRAL_VIDEO_URL: z.string().url().default('https://kinkane.app/about'),

  // While NOW() is before this, invites use the "Around the World in 80 Days"
  // launch copy; after it, the evergreen copy. Unset means the campaign is over
  // (or was never configured) and everyone gets evergreen — the safe default,
  // since the launch copy promises a challenge that may not be running.
  // Mirrors how FOUNDING_OFFER_ENDS_AT gates launch pricing.
  REFERRAL_CAMPAIGN_ENDS_AT: z.coerce.date().optional(),

  // Day one of the competition. The analytics charts number their weeks from
  // the Monday on or before this, so "Wk 3" means the third week of the
  // campaign rather than the third bar on a rolling window.
  //
  // Unset falls back to the earliest invite ever sent, which is the honest
  // answer for an unconfigured deploy: the campaign effectively began when
  // someone first shared a link. Setting it explicitly is still better, since
  // it survives that first invite being deleted and lets the charts cover a
  // launch window that started before anyone shared anything.
  REFERRAL_CAMPAIGN_STARTS_AT: z.coerce.date().optional(),

  // Where a user's country comes from. Two independent sources, tried in order:
  //
  // 1. A trusted geo header set by the CDN/proxy in front of this server
  //    (Cloudflare's cf-ipcountry, Vercel's x-vercel-ip-country, and so on).
  //    Cheapest and most accurate when it exists, but ONLY trustworthy when
  //    every request genuinely passes through that proxy — a client can forge
  //    any header it likes, so leaving this set while exposing the origin
  //    directly hands users a free country picker. Unset means "don't trust
  //    any header", which is the safe default.
  // 2. A local MaxMind GeoLite2 country database, if one is on disk. Requires
  //    the optional `maxmind` package; when either is missing the lookup is
  //    skipped rather than failing, and country resolves to unknown.
  //
  // Both absent is a supported configuration: signups simply carry no country
  // and score nothing, which is strictly better than guessing.
  GEO_COUNTRY_HEADER: z.string().min(1).optional(),
  MAXMIND_DB_PATH: z.string().min(1).optional(),

  // Master switch for Plus feature gating. Off by default so the gate can be
  // deployed dark and turned on (or reverted) without shipping code.
  GATING_ENABLED: z
    .string()
    .default('false')
    .transform((v) => v === 'true'),

  // Gardners Books — I12 Home Delivery (dropship) ordering account. This is
  // a separate FTP account/directory set (HOMEORD/HOMEACK/etc.) from the
  // read-only catalogue feeds ingested by onix_ingester — confirm with
  // Gardners whether it shares a host with the Bespoke Inventory account or
  // needs its own credentials before pointing this at production.
  GARDNERS_DROPSHIP_SFTP_HOST: z.string().min(1).optional(),
  GARDNERS_DROPSHIP_SFTP_PORT: z.coerce.number().default(22),
  GARDNERS_DROPSHIP_SFTP_USERNAME: z.string().min(1).optional(),
  GARDNERS_DROPSHIP_SFTP_PASSWORD: z.string().min(1).optional(),
  // Your 6-character Gardners account code, quoted in every HEADER record.
  GARDNERS_DROPSHIP_ACCOUNT_CODE: z.string().length(6).optional(),
  // Default value for the HEADER TESTING flag on newly created orders.
  // Gardners acknowledges test orders normally but never creates the order
  // lines — keep this true until you deliberately want a real order placed.
  GARDNERS_DROPSHIP_DEFAULT_TESTING: z
    .string()
    .default('true')
    .transform((v) => v === 'true'),
  // Escape hatch for the one legitimate case of talking to Gardners from a
  // developer machine: scripts/gardners-dropship-test.ts. While NODE_ENV is
  // 'development' and this is false, nothing reaches Gardners' Home Delivery
  // SFTP at all — no order file, no ack poll — regardless of credentials or of
  // the per-order TESTING flag. See connection.service.ts.
  GARDNERS_DROPSHIP_ALLOW_IN_DEV: z
    .string()
    .default('false')
    .transform((v) => v === 'true'),
  // Hard off-switch for non-development deployments that must never reach
  // Gardners (staging runs NODE_ENV=production). Wins over ALLOW_IN_DEV.
  GARDNERS_DROPSHIP_DISABLED: z
    .string()
    .default('false')
    .transform((v) => v === 'true'),

  // ── Commerce ────────────────────────────────────────────────────────────────
  // Cart, checkout and order pricing. Everything here is policy, not law we
  // control, which is why it is configuration rather than code: shipping is our
  // own pricing decision, and VAT is an external rule that changes on someone
  // else's timetable. See docs/ecommerce-plan.md.

  // Country resolution is NOT configured here — commerce reads it from
  // geoService, which owns GEO_COUNTRY_HEADER and MAXMIND_DB_PATH above.
  // Commerce no longer uses it for currency (always GBP); it is still read for
  // referral scoring, and one header lookup keeps the two from disagreeing.

  // No currency settings: the shop sells in GBP, exactly as Gardners quotes it.
  // See SHOP_CURRENCY in services/commerce/pricing.

  // The launch promotion printed on every page of the shop: a percentage off
  // someone's first order, applied automatically at checkout rather than typed
  // in as a code — the checkout design has no field for one. Set to 0 to turn
  // the promotion off; the banner text is separate and lives with the
  // storefront, so the two can disagree if nobody keeps them in step.
  FIRST_ORDER_DISCOUNT_PERCENT: z.coerce.number().min(0).max(100).default(0),

  // Shipping, in GBP pence, resolved most-specific-first:
  // country code -> region (EU/ROW) -> ROW. Gardners bills us per line, so a
  // flat per-order rate on a large basket is a deliberate margin decision.
  //
  // These defaults were re-derived from Gardners' own cost tables (the July
  // 2026 international CDF sheet and the October 2025 Royal Mail sheet) after
  // the previous set was found to be selling below cost on every non-European
  // destination: Ghana cost £32.52 to ship tracked against £11.99 collected.
  // Each figure here is the *tracked* cost at the 0.5kg band plus Gardners'
  // £0.70 fulfilment fee, rounded up, with the EU carrying its £3 B2C customs
  // surcharge as well.
  //
  // This is a stopgap. It is flat per order, assumes a 0.5kg parcel, and
  // therefore still loses money on anything heavy. The real fix is the
  // weight-banded per-country rate table — see services/commerce/shipping.
  SHIPPING_RATES: z
    .string()
    .default(
      'GB:349,IE:1099,EU:1499,US:1199,CA:1199,AU:1099,NZ:1199,' +
        'GH:3399,NG:2399,KE:2699,ZA:2499,JM:3899,ROW:2499',
    ),
  SHIPPING_PER_ITEM_GBP_PENCE: z.coerce.number().int().min(0).default(0),

  /**
   * Whether to quote from the weight-banded rate table instead of the flat
   * SHIPPING_RATES map above.
   *
   * A switch rather than a deletion so the two can be compared against real
   * baskets in staging, and so a bad rate seed is one variable away from being
   * backed out rather than a rollback.
   */
  // Note the string transform rather than z.coerce.boolean(): coercion follows
  // JavaScript truthiness, under which the string "false" is true — which for
  // this variable would mean switching the whole quote path on while the
  // environment says it is off.
  SHIPPING_USE_RATE_TABLE: z
    .string()
    .default('false')
    .transform((v) => v === 'true'),

  // ── What Gardners add on top of the postage itself ────────────────────────
  // From the October 2025 Royal Mail sheet: "A service fee of £0.70 per one
  // item parcel applies, plus £0.08 per item for subsequent 3 items, with no
  // additional charge after 4 items per parcel."
  SHIPPING_FULFILMENT_FIRST_ITEM_PENCE: z.coerce.number().int().min(0).default(70),
  SHIPPING_FULFILMENT_EXTRA_ITEM_PENCE: z.coerce.number().int().min(0).default(8),
  /** How many items past the first attract the extra fee. Four items, so three. */
  SHIPPING_FULFILMENT_EXTRA_ITEM_LIMIT: z.coerce.number().int().min(0).default(3),

  /**
   * "A £3 surcharge on all B2C Shipments despatched from the UK to EU
   * Destinations from 1st July to mitigate the new EU customs and import
   * processes." Applies to the EU only, on top of the postage.
   */
  SHIPPING_EU_SURCHARGE_PENCE: z.coerce.number().int().min(0).default(300),

  /**
   * Royal Mail's peak season, as MM-DD. The window wraps the new year
   * (17 November to 6 January), which is why it is two values and not a range.
   * Only the UK large letter has a peak price at all.
   */
  SHIPPING_PEAK_START_MMDD: z.string().regex(/^\d{2}-\d{2}$/).default('11-17'),
  SHIPPING_PEAK_END_MMDD: z.string().regex(/^\d{2}-\d{2}$/).default('01-06'),

  /**
   * Margin on top of cost, as a percentage. Zero means we charge exactly what
   * Gardners charge us and make nothing on postage, which is the launch
   * position: the books carry the margin.
   */
  SHIPPING_MARKUP_PERCENT: z.coerce.number().min(0).max(100).default(0),
  // Order subtotal (GBP pence) at or above which shipping is free. Unset = never.
  SHIPPING_FREE_THRESHOLD_GBP_PENCE: z.coerce.number().int().min(0).optional(),
  /**
   * Where the free-shipping threshold is honoured, as a comma-separated list of
   * ISO codes. Empty means everywhere, which is what the code did before this
   * existed and is why it now has to be set deliberately.
   *
   * Free shipping is affordable exactly where shipping is cheap. On a £40
   * basket to Ghana the threshold gave away a £33 parcel — the promotion cost
   * more than the margin on the books it was promoting.
   */
  SHIPPING_FREE_THRESHOLD_COUNTRIES: z.string().default('GB'),

  // VAT by destination country, as a percentage. Physical books are zero-rated
  // in the UK and Ireland, which is why the launch default is genuinely 0 and
  // not a simplification. This table cannot express EU OSS thresholds, US sales
  // tax nexus, or import duty — it is a documented stopgap, and `tax_source` is
  // stored per order so a later correction can find the affected rows.
  VAT_RATES: z.string().default('GB:0,IE:0,US:0'),
  VAT_DEFAULT_RATE_PERCENT: z.coerce.number().min(0).max(100).default(0),
  // false => tax is added on top of the book price at checkout.
  // true  => the book price is treated as already including it, so a non-zero
  //          rate comes out of our margin rather than the customer's total.
  // Defaults to false: silently absorbing a destination's tax is a decision
  // that should be made on purpose, not inherited.
  VAT_PRICES_INCLUDE_TAX: z
    .string()
    .default('false')
    .transform((v) => v === 'true'),

  // ISO country -> Gardners region code(s) from REGIONS.CSV, pipe-separated
  // where a country sits in more than one region (e.g. 'GH:AFR|WAF').
  //
  // Ships EMPTY on purpose. Gardners' region vocabulary is its own and does not
  // line up with ISO-3166, and a guessed mapping is worse than none: it would
  // silently authorise sales into territories nobody has checked the rights
  // for. While this is empty, any title that *has* market restrictions is
  // blocked from sale (titles with no restriction rows — the vast majority —
  // are unaffected). Populate it before selling restricted titles abroad.
  GARDNERS_REGION_BY_COUNTRY: z.string().default(''),

  // ISO country -> the country NAME Gardners expects in ICOUNTRY/DCOUNTRY.
  // Overrides and extends the built-in table in
  // services/commerce/gardners-countries.ts, e.g.
  //   GARDNERS_COUNTRY_NAMES_EXTRA=US:UNITED STATES OF AMERICA,TR:TURKIYE
  //
  // Exists because the authoritative list ("I12d FTP Country List.txt") is NOT
  // in the specification PDF — it is sent separately on request from
  // ITServices@gardners.com. Most of the built-in table is therefore an
  // educated guess, and this lets the real names be applied without a deploy.
  GARDNERS_COUNTRY_NAMES_EXTRA: z.string().default(''),

  // Per-line and per-cart quantity ceilings. This is a bookshop on a home
  // delivery service, not a trade counter.
  CART_MAX_QUANTITY_PER_LINE: z.coerce.number().int().min(1).default(10),
  CART_MAX_ITEMS: z.coerce.number().int().min(1).default(20),
  // How long a guest cart survives without an account behind it. Long enough
  // to span a "think about it overnight" gap, short enough that abandoned
  // guest carts are not an unbounded table. A signed-in cart never expires.
  GUEST_CART_TTL_DAYS: z.coerce.number().int().min(1).max(365).default(30),

  // Where Stripe returns the buyer after a one-time order checkout.
  STRIPE_ORDER_SUCCESS_URL: z.string().url().optional(),
  STRIPE_ORDER_CANCEL_URL: z.string().url().optional(),

  // NielsenIQ BookData Online — review quotes, keyed by ISBN.
  //
  // Master switch, off by default: the account is metered by the record and
  // the batch job will happily spend the day's allowance the moment it is
  // deployed, so turning this on should be a deliberate act.
  NIELSEN_REVIEWS_ENABLED: z
    .string()
    .default('false')
    .transform((v) => v === 'true'),
  NIELSEN_CLIENT_ID: z.string().min(1).optional(),
  NIELSEN_PASSWORD: z.string().min(1).optional(),
  // The developer guide prints this as http:// — the service redirects to
  // https and the credentials ride in the query string, so default to https.
  NIELSEN_BASE_URL: z
    .string()
    .url()
    .default('https://ws.nielsenbookdataonline.com/BDOLRest/RESTwebServices/BDOLrequest'),
  // Selects which territory's variant of the descriptive fields is returned
  // (INT, UK, AU, NZ, SA, US, IN). It does not filter which editions match.
  NIELSEN_TERRITORY: z.string().default('UK'),
  NIELSEN_REVIEWS_CRON: z.string().default('0 1 * * *'),
  // The two halves of the daily record allowance. They must add up to no more
  // than the account limit (1,000 on the trial) — keeping a little headroom is
  // sensible, since Nielsen publishes no usage figures to reconcile against.
  NIELSEN_DAILY_BATCH_BUDGET: z.coerce.number().int().min(0).default(900),
  NIELSEN_DAILY_ONDEMAND_BUDGET: z.coerce.number().int().min(0).default(100),
  NIELSEN_REQUEST_DELAY_MS: z.coerce.number().int().min(0).default(250),
  // How long before a book Nielsen had no review for is worth asking about
  // again. Reviews are often filed well after publication.
  NIELSEN_MISS_RECHECK_DAYS: z.coerce.number().int().min(1).default(90),

  // ── BDS (Bibliographic Data Services) — author bios + review quotes ─────────
  //
  // Off by default for the same reason as Nielsen: turning on a paid data
  // source should be a deliberate act, and the licence terms (display rights,
  // storage, termination) were still open when this was built.
  BDS_ENRICHMENT_ENABLED: z
    .string()
    .default('false')
    .transform((v) => v === 'true'),
  // ACS user account issued by BDS. The API trades these for a bearer token
  // valid for a year, so they are used about once a year, not per request.
  BDS_USERNAME: z.string().min(1).optional(),
  BDS_PASSWORD: z.string().min(1).optional(),
  BDS_BASE_URL: z.string().url().default('https://elastic.bdslive.com/bds/include/xmla-api.php'),
  BDS_ENRICHMENT_CRON: z.string().default('30 2 * * *'),
  // ISBNs per API call. BDS quote 100 as the ceiling; lower it only if they
  // ask us to.
  BDS_BATCH_SIZE: z.coerce.number().int().min(1).max(100).default(100),
  // How many ISBNs the nightly sweep looks up. BDS publish no quota, so this is
  // politeness plus a cap on how long one night's run can take: 20,000 is 200
  // calls, a couple of minutes at the default delay.
  BDS_NIGHTLY_ISBN_LIMIT: z.coerce.number().int().min(0).default(20_000),
  BDS_REQUEST_DELAY_MS: z.coerce.number().int().min(0).default(500),
  // How long an empty answer is trusted before the book is asked about again.
  // Bios and quotes are often added after publication.
  BDS_MISS_RECHECK_DAYS: z.coerce.number().int().min(1).default(60),
  // The daily "what changed at BDS" pass pages through every record BDS
  // updated yesterday, not just ours, so it is capped. See runDailyDelta.
  BDS_DELTA_MAX_PAGES: z.coerce.number().int().min(0).default(100),

  // ── Publisher reviews — extracted from the ONIX long description ───────────
  //
  // The nightly re-extraction is off by default: switch it on once
  // scripts/publisher-reviews-backfill.ts has run, or the first night tries to
  // catch up on every book at once.
  PUBLISHER_REVIEWS_ENABLED: z
    .string()
    .default('false')
    .transform((v) => v === 'true'),
  PUBLISHER_REVIEWS_CRON: z.string().default('0 4 * * *'),
  // Off means rules only: descriptions the rules cannot split cleanly are
  // stored as 'rules_fallback' and can be retried later with --retry-fallback.
  PUBLISHER_REVIEWS_LLM_ENABLED: z
    .string()
    .default('true')
    .transform((v) => v === 'true'),
  // Gemini calls in flight at once during a run. Each is one description.
  PUBLISHER_REVIEWS_LLM_CONCURRENCY: z.coerce.number().int().min(1).max(50).default(8),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment variables:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const env = parsed.data;

/**
 * Cross-field checks zod cannot express field-by-field. These throw at boot
 * rather than degrading, for the same reason the commerce parsers below do: a
 * backfill cutoff tighter than the strict one is not a worse search, it is a
 * search whose second tier can never return a row, and it would look exactly
 * like a recall problem in production.
 */
if (env.RECO_BACKFILL_MAX < env.RECO_SIMILARITY_MAX) {
  console.error(
    `Invalid environment variables: RECO_BACKFILL_MAX (${env.RECO_BACKFILL_MAX}) must be >= ` +
      `RECO_SIMILARITY_MAX (${env.RECO_SIMILARITY_MAX}) — the backfill tier reaches further out, not nearer in.`,
  );
  process.exit(1);
}

// The weights are percentages, so they have to behave like percentages. This is
// an exit rather than a warning because the alternative is a file that reads
// like a set of shares and is not one: 40/30/20/20 looks like it gives books
// 40% of the search and actually gives it 36%, and nothing downstream would
// ever say so. Normalising silently would be worse still — the numbers on the
// screen would stop being the numbers in use.
//
// Note this is a constraint on the file, not on the maths. The combination
// divides through by the total anyway (see lib/vector.ts), so a set summing to
// 110 would search fine; it just could not be read off the page and trusted.
const WEIGHT_TOTAL = 100;
const weightEntries = {
  RECO_WEIGHT_BOOKS: env.RECO_WEIGHT_BOOKS,
  RECO_WEIGHT_FEELINGS: env.RECO_WEIGHT_FEELINGS,
  RECO_WEIGHT_GENRES: env.RECO_WEIGHT_GENRES,
  RECO_WEIGHT_DISLIKES: env.RECO_WEIGHT_DISLIKES,
  RECO_WEIGHT_TAGS: env.RECO_WEIGHT_TAGS,
};
const weightSum = Object.values(weightEntries).reduce((a, n) => a + n, 0);

if (weightSum !== WEIGHT_TOTAL) {
  const listed = Object.entries(weightEntries)
    .map(([k, v]) => `  ${k}=${v}`)
    .join('\n');
  console.error(
    `Invalid environment variables: the RECO_WEIGHT_* values are percentage shares of one ` +
      `search and must total exactly ${WEIGHT_TOTAL}, but they total ${weightSum}.\n${listed}\n` +
      `Adjust by ${weightSum > WEIGHT_TOTAL ? weightSum - WEIGHT_TOTAL : WEIGHT_TOTAL - weightSum} ` +
      `${weightSum > WEIGHT_TOTAL ? 'down' : 'up'} across the five. Setting a field to 0 removes it ` +
      `from the search; its share has to go to one of the others.`,
  );
  process.exit(1);
}

// A warning rather than an exit: the search still works, it just stops being
// two-tiered. The two cutoffs were tuned against a books lane that embedded
// TITLES, whose vectors sit far from everything in the catalogue. A centroid of
// real book embeddings lands in the dense middle instead, so the same 0.5
// admits almost everything — measured at 99.7% of an 83k catalogue. Nothing
// breaks, but the strict tier stops excluding anything and a reader whose taste
// matches nothing still gets a full page of confident-looking results.
if (env.RECO_BOOKS_FROM_EMBEDDINGS && env.RECO_SIMILARITY_MAX >= 0.4) {
  console.warn(
    `RECO_BOOKS_FROM_EMBEDDINGS is on but RECO_SIMILARITY_MAX is still ${env.RECO_SIMILARITY_MAX}. ` +
      `That cutoff was tuned for the titles lane and admits nearly the whole catalogue against real ` +
      `book vectors, so the strict tier excludes nothing and the backfill tier can never fire. ` +
      `Re-measure with scripts/reco-cutoff-probe.ts — around 0.25/0.32 on an 83k catalogue.`,
  );
}

// Each App Store product must be one product. A founding ID copied from a
// standard one would mark every standard buyer a Founding Member, and an ID
// listed under both plans would record annual buyers as monthly.
const appleProductEntries = Object.entries({
  APPLE_PRODUCT_PLUS_MONTHLY: env.APPLE_PRODUCT_PLUS_MONTHLY,
  APPLE_PRODUCT_PLUS_ANNUAL: env.APPLE_PRODUCT_PLUS_ANNUAL,
  APPLE_PRODUCT_PLUS_MONTHLY_FOUNDING: env.APPLE_PRODUCT_PLUS_MONTHLY_FOUNDING,
  APPLE_PRODUCT_PLUS_ANNUAL_FOUNDING: env.APPLE_PRODUCT_PLUS_ANNUAL_FOUNDING,
}).filter((entry): entry is [string, string] => entry[1] !== undefined);
const appleProductIds = appleProductEntries.map(([, id]) => id);
if (new Set(appleProductIds).size !== appleProductIds.length) {
  const listed = appleProductEntries.map(([k, v]) => `  ${k}=${v}`).join('\n');
  console.error(
    `Invalid environment variables: the APPLE_PRODUCT_PLUS_* values must all be different App Store products, ` +
      `but at least two are the same.\n${listed}`,
  );
  process.exit(1);
}

if (env.RECO_FETCH_POOL < env.RECO_TARGET_RESULTS) {
  console.error(
    `Invalid environment variables: RECO_FETCH_POOL (${env.RECO_FETCH_POOL}) must be >= ` +
      `RECO_TARGET_RESULTS (${env.RECO_TARGET_RESULTS}) — the pool is deduped down to the target, so it cannot start smaller.`,
  );
  process.exit(1);
}

/**
 * Parsers for the `A,B,C` and `KEY:VALUE,KEY:VALUE` env formats used by the
 * commerce settings.
 *
 * These deliberately **throw at boot** on anything malformed rather than
 * skipping the bad entry. Every one of these tables is money: a typo'd FX rate
 * that silently parses to NaN, or a shipping rule that quietly disappears,
 * shows up as a wrong charge on a real customer's card long before anyone
 * notices it in a log. A server that refuses to start is the cheap failure.
 */
function parseList(raw: string): string[] {
  return raw
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function parseMap<T>(raw: string, coerce: (value: string) => T): Record<string, T> {
  const out: Record<string, T> = {};

  for (const entry of parseList(raw)) {
    const separator = entry.indexOf(':');
    if (separator === -1) {
      throw new Error(`Malformed key:value config entry "${entry}" — expected KEY:VALUE`);
    }

    const key = entry.slice(0, separator).trim().toUpperCase();
    const value = coerce(entry.slice(separator + 1).trim());

    if (!key) {
      throw new Error(`Malformed key:value config entry "${entry}" — empty key`);
    }
    if (typeof value === 'number' && !Number.isFinite(value)) {
      throw new Error(`Malformed key:value config entry "${entry}" — value is not a number`);
    }

    out[key] = value;
  }

  return out;
}

type FirebaseCredentials = {
  projectId: string;
  clientEmail: string;
  privateKey: string;
};

/**
 * Resolves Firebase Admin credentials from whichever of the two supported
 * forms is configured, preferring the base64 service-account JSON.
 *
 * Fails the process rather than returning undefined: Firebase backs Google
 * sign-in and push notifications, so booting without it produces a server
 * that looks healthy and then rejects logins at request time. Failing at
 * startup keeps that visible in the deploy logs instead. This matches the
 * previous behaviour, where the three fields were required by the schema.
 */
function resolveFirebaseCredentials(): FirebaseCredentials {
  if (env.FIREBASE_SERVICE_ACCOUNT_B64) {
    let serviceAccount: Record<string, unknown>;
    try {
      const json = Buffer.from(env.FIREBASE_SERVICE_ACCOUNT_B64, 'base64').toString('utf8');
      serviceAccount = JSON.parse(json);
    } catch (err) {
      console.error(
        'FIREBASE_SERVICE_ACCOUNT_B64 is not valid base64-encoded JSON:',
        (err as Error).message,
      );
      console.error('Generate it with: base64 -i serviceAccountKey.json');
      process.exit(1);
    }

    const { project_id: projectId, client_email: clientEmail, private_key: privateKey } =
      serviceAccount as { project_id?: string; client_email?: string; private_key?: string };

    if (!projectId || !clientEmail || !privateKey) {
      console.error(
        'FIREBASE_SERVICE_ACCOUNT_B64 decoded, but is missing one of: project_id, client_email, private_key.',
      );
      console.error('Use the service-account JSON downloaded from the Firebase console verbatim.');
      process.exit(1);
    }

    // JSON.parse already turns the file's \n escapes into real newlines. The
    // unescape below is a no-op on a well-formed key and only rescues a
    // double-escaped one, which some JSON-editing tools produce.
    return { projectId, clientEmail, privateKey: privateKey.replace(/\\n/g, '\n') };
  }

  if (env.FIREBASE_PROJECT_ID && env.FIREBASE_CLIENT_EMAIL && env.FIREBASE_PRIVATE_KEY) {
    return {
      projectId: env.FIREBASE_PROJECT_ID,
      clientEmail: env.FIREBASE_CLIENT_EMAIL,
      // Env files and dashboards escape newlines as \n literals — unescape them.
      privateKey: env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    };
  }

  console.error(
    'Missing Firebase credentials. Set FIREBASE_SERVICE_ACCOUNT_B64 (preferred), or all of FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY.',
  );
  process.exit(1);
}

const firebaseCredentials = resolveFirebaseCredentials();

export const config = {
  port: env.PORT,
  nodeEnv: env.NODE_ENV,
  logLevel: env.LOG_LEVEL,
  logRequestPayloads: env.LOG_REQUEST_PAYLOADS ?? env.NODE_ENV === 'development',
  database: {
    url: env.DATABASE_URL,
    statementTimeoutMs: env.DATABASE_STATEMENT_TIMEOUT_MS,
  },
  redis: {
    url: env.REDIS_URL,
  },
  jwt: {
    accessSecret: env.JWT_ACCESS_SECRET,
    adminSecret: env.ADMIN_JWT_SECRET,
    adminBootstrapEmail: env.ADMIN_BOOTSTRAP_EMAIL,
    adminBootstrapPassword: env.ADMIN_BOOTSTRAP_PASSWORD,
    adminTtl: env.ADMIN_TOKEN_TTL,
    refreshSecret: env.JWT_REFRESH_SECRET,
    accessTtl: env.ACCESS_TOKEN_TTL,
    refreshTtl: env.REFRESH_TOKEN_TTL,
  },
  firebase: firebaseCredentials,
  gemini: {
    apiKey: env.GEMINI_API_KEY,
    embeddingModel: env.GEMINI_EMBEDDING_MODEL,
    flashModel: env.GEMINI_FLASH_MODEL,
    flashModelFallback: env.GEMINI_FLASH_MODEL_FALLBACK,
  },
  guestSession: {
    ttlHours: env.GUEST_SESSION_TTL_HOURS,
  },
  recommendations: {
    weightingEnabled: env.RECO_WEIGHTING_ENABLED,
    booksFromEmbeddings: env.RECO_BOOKS_FROM_EMBEDDINGS,
    // 0-100 per field; see the env schema for why these are relative rather
    // than shares of a budget.
    weights: {
      genres: env.RECO_WEIGHT_GENRES,
      books: env.RECO_WEIGHT_BOOKS,
      feelings: env.RECO_WEIGHT_FEELINGS,
      dislikes: env.RECO_WEIGHT_DISLIKES,
      tags: env.RECO_WEIGHT_TAGS,
    },
    similarityMax: env.RECO_SIMILARITY_MAX,
    backfillMax: env.RECO_BACKFILL_MAX,
    targetResults: env.RECO_TARGET_RESULTS,
    fetchPool: env.RECO_FETCH_POOL,
  },
  email: {
    apiKey: env.RESEND_API_KEY,
    from: env.EMAIL_FROM,
    fromName: env.EMAIL_FROM_NAME,
    supportInbox: env.SUPPORT_INBOX ?? env.EMAIL_FROM,
    restockInbox: env.RESTOCK_INBOX,
    reportsInbox: env.REPORTS_INBOX,
    contactFrom: env.EMAIL_CONTACT_FROM,
  },
  appUrl: env.APP_URL,
  shortLinkUrl: (env.SHORT_LINK_URL ?? `${env.APP_URL}/l`).replace(/\/+$/, ''),
  adminConsoleUrl: (env.ADMIN_CONSOLE_URL ?? `${env.APP_URL}/admin`).replace(/\/+$/, ''),
  referrals: {
    videoUrl: env.REFERRAL_VIDEO_URL,
    campaignEndsAt: env.REFERRAL_CAMPAIGN_ENDS_AT,
    campaignStartsAt: env.REFERRAL_CAMPAIGN_STARTS_AT,
    // Lower-cased once here so the header lookup never has to care about the
    // casing used in the env var — Node normalizes incoming header names, the
    // config value has to match.
    countryHeader: env.GEO_COUNTRY_HEADER?.toLowerCase(),
    maxmindDbPath: env.MAXMIND_DB_PATH,
  },
  adminToken: env.ADMIN_TOKEN,
  unsubscribeSecret: env.UNSUBSCRIBE_SECRET,
  swagger: {
    password: env.SWAGGER_PASSWORD,
    sessionTtlHours: env.SWAGGER_SESSION_TTL_HOURS,
    // Absence of a password is what disables the docs — see the schema above.
    enabled: env.SWAGGER_PASSWORD !== undefined,
  },
  cloudinary: {
    cloudName: env.CLOUDINARY_CLOUD_NAME,
    apiKey: env.CLOUDINARY_API_KEY,
    apiSecret: env.CLOUDINARY_API_SECRET,
    uploadRoot: env.CLOUDINARY_UPLOAD_ROOT,
    requireSignedUploads: env.CLOUDINARY_REQUIRE_SIGNED_UPLOADS,
  },
  stripe: {
    secretKey: env.STRIPE_SECRET_KEY,
    webhookSecret: env.STRIPE_WEBHOOK_SECRET,
    prices: {
      monthly: env.STRIPE_PRICE_PLUS_MONTHLY,
      annual: env.STRIPE_PRICE_PLUS_ANNUAL,
      monthlyFounding: env.STRIPE_PRICE_PLUS_MONTHLY_FOUNDING,
      annualFounding: env.STRIPE_PRICE_PLUS_ANNUAL_FOUNDING,
    },
    foundingPeriodMonths: env.FOUNDING_PERIOD_MONTHS,
    legacyFoundingEndsAt: env.FOUNDING_OFFER_ENDS_AT,
    checkoutSuccessUrl: env.STRIPE_CHECKOUT_SUCCESS_URL ?? `${env.APP_URL}/account/subscription?checkout=success`,
    checkoutCancelUrl: env.STRIPE_CHECKOUT_CANCEL_URL ?? `${env.APP_URL}/account/subscription?checkout=cancelled`,
  },
  apple: {
    issuerId: env.APPLE_IAP_ISSUER_ID,
    keyId: env.APPLE_IAP_KEY_ID,
    privateKey: env.APPLE_IAP_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    bundleId: env.APPLE_BUNDLE_ID,
    products: {
      monthly: env.APPLE_PRODUCT_PLUS_MONTHLY,
      annual: env.APPLE_PRODUCT_PLUS_ANNUAL,
    },
    // Every App Store product that unlocks Plus, keyed by its Product ID. The
    // one place a product's plan and founding status are decided; the IDs are
    // checked distinct at boot above.
    productsById: Object.fromEntries(
      (
        [
          [env.APPLE_PRODUCT_PLUS_MONTHLY, { plan: 'monthly', founding: false }],
          [env.APPLE_PRODUCT_PLUS_ANNUAL, { plan: 'annual', founding: false }],
          [env.APPLE_PRODUCT_PLUS_MONTHLY_FOUNDING, { plan: 'monthly', founding: true }],
          [env.APPLE_PRODUCT_PLUS_ANNUAL_FOUNDING, { plan: 'annual', founding: true }],
        ] as const
      ).filter(([id]) => id !== undefined),
    ) as Record<string, { plan: 'monthly' | 'annual'; founding: boolean }>,
    allowSandbox: env.APPLE_IAP_ALLOW_SANDBOX,
  },
  gatingEnabled: env.GATING_ENABLED,
  gardnersDropship: {
    sftp: {
      host: env.GARDNERS_DROPSHIP_SFTP_HOST,
      port: env.GARDNERS_DROPSHIP_SFTP_PORT,
      username: env.GARDNERS_DROPSHIP_SFTP_USERNAME,
      password: env.GARDNERS_DROPSHIP_SFTP_PASSWORD,
    },
    accountCode: env.GARDNERS_DROPSHIP_ACCOUNT_CODE,
    defaultTesting: env.GARDNERS_DROPSHIP_DEFAULT_TESTING,
    allowInDev: env.GARDNERS_DROPSHIP_ALLOW_IN_DEV,
    disabled: env.GARDNERS_DROPSHIP_DISABLED,
  },
  commerce: {
    shipping: {
      rates: parseMap(env.SHIPPING_RATES, Number),
      perItemGbpPence: env.SHIPPING_PER_ITEM_GBP_PENCE,
      freeThresholdGbpPence: env.SHIPPING_FREE_THRESHOLD_GBP_PENCE,
      freeThresholdCountries: env.SHIPPING_FREE_THRESHOLD_COUNTRIES.split(',')
        .map((code) => code.trim().toUpperCase())
        .filter(Boolean),
      useRateTable: env.SHIPPING_USE_RATE_TABLE,
      fulfilmentFirstItemPence: env.SHIPPING_FULFILMENT_FIRST_ITEM_PENCE,
      fulfilmentExtraItemPence: env.SHIPPING_FULFILMENT_EXTRA_ITEM_PENCE,
      fulfilmentExtraItemLimit: env.SHIPPING_FULFILMENT_EXTRA_ITEM_LIMIT,
      euSurchargePence: env.SHIPPING_EU_SURCHARGE_PENCE,
      peakStartMmdd: env.SHIPPING_PEAK_START_MMDD,
      peakEndMmdd: env.SHIPPING_PEAK_END_MMDD,
      markupPercent: env.SHIPPING_MARKUP_PERCENT,
    },
    tax: {
      rates: parseMap(env.VAT_RATES, Number),
      defaultRatePercent: env.VAT_DEFAULT_RATE_PERCENT,
      pricesIncludeTax: env.VAT_PRICES_INCLUDE_TAX,
    },
    gardnersRegionByCountry: parseMap(env.GARDNERS_REGION_BY_COUNTRY, (v) => v.toUpperCase()),
    gardnersCountryNamesExtra: parseMap(env.GARDNERS_COUNTRY_NAMES_EXTRA, (v) => v.toUpperCase()),
    discount: {
      firstOrderPercent: env.FIRST_ORDER_DISCOUNT_PERCENT,
    },
    cart: {
      maxQuantityPerLine: env.CART_MAX_QUANTITY_PER_LINE,
      maxItems: env.CART_MAX_ITEMS,
      guestTtlDays: env.GUEST_CART_TTL_DAYS,
    },
    orderSuccessUrl: env.STRIPE_ORDER_SUCCESS_URL ?? `${env.APP_URL}/cart?checkout=success`,
    orderCancelUrl: env.STRIPE_ORDER_CANCEL_URL ?? `${env.APP_URL}/cart?checkout=cancelled`,
  },
  nielsen: {
    // Credentials are part of the switch: without them every lookup would
    // fail, so treat an unconfigured account as "feature off" rather than
    // letting the cron wake up and error its way through a batch.
    enabled: env.NIELSEN_REVIEWS_ENABLED && !!env.NIELSEN_CLIENT_ID && !!env.NIELSEN_PASSWORD,
    clientId: env.NIELSEN_CLIENT_ID,
    password: env.NIELSEN_PASSWORD,
    baseUrl: env.NIELSEN_BASE_URL,
    territory: env.NIELSEN_TERRITORY,
    cronSchedule: env.NIELSEN_REVIEWS_CRON,
    dailyBatchBudget: env.NIELSEN_DAILY_BATCH_BUDGET,
    dailyOnDemandBudget: env.NIELSEN_DAILY_ONDEMAND_BUDGET,
    requestDelayMs: env.NIELSEN_REQUEST_DELAY_MS,
    missRecheckDays: env.NIELSEN_MISS_RECHECK_DAYS,
  },
  bds: {
    // As with Nielsen, missing credentials mean "feature off", not a cron that
    // wakes up nightly to fail.
    enabled: env.BDS_ENRICHMENT_ENABLED && !!env.BDS_USERNAME && !!env.BDS_PASSWORD,
    username: env.BDS_USERNAME,
    password: env.BDS_PASSWORD,
    baseUrl: env.BDS_BASE_URL,
    cronSchedule: env.BDS_ENRICHMENT_CRON,
    batchSize: env.BDS_BATCH_SIZE,
    nightlyIsbnLimit: env.BDS_NIGHTLY_ISBN_LIMIT,
    requestDelayMs: env.BDS_REQUEST_DELAY_MS,
    missRecheckDays: env.BDS_MISS_RECHECK_DAYS,
    deltaMaxPages: env.BDS_DELTA_MAX_PAGES,
  },

  publisherReviews: {
    enabled: env.PUBLISHER_REVIEWS_ENABLED,
    cronSchedule: env.PUBLISHER_REVIEWS_CRON,
    llmEnabled: env.PUBLISHER_REVIEWS_LLM_ENABLED,
    llmConcurrency: env.PUBLISHER_REVIEWS_LLM_CONCURRENCY,
  },
} as const;

export type Config = typeof config;
