# Changelog


## 2026-12-08

### Features

* admin CSV exports now download every row instead of stopping at 5,000 ([95071dc](https://adl.github.com/adl-developer/kinkane-backend/commit/95071dc0f987c90af54850cf68d3e5376744336e)) — [details](changelog/2026-12-08-streamed-admin-exports.md)
* let admins download each referral tile's table as a spreadsheet ([da1569d](https://adl.github.com/adl-developer/kinkane-backend/commit/da1569d5acc5c3e632cb76b921cb75f3fa3507e6)) — [details](changelog/2026-12-08-referral-tile-exports.md)

### Bug Fixes

* show full country names in the Travellers export and keep the referral files adding up ([1ea951f](https://adl.github.com/adl-developer/kinkane-backend/commit/1ea951f24dd7a3ff9a3bb61313d6447a00681d73)) — [details](changelog/2026-12-08-referral-tile-exports.md)


## 2026-12-06

### Bug Fixes

* admin passwords need 8 characters, not 12 ([e80a9ae](https://adl.github.com/adl-developer/kinkane-backend/commit/e80a9aeb2ac42516295cc5a5b50f9bec7dcea124))


## 2026-12-03

### Features

* show each customer's membership (Trial, Plus Plan or Free Plan) in the admin Customers list ([09c6314](https://adl.github.com/adl-developer/kinkane-backend/commit/09c6314af5a3993b3ba47f1d884a53b2f58dbfb2)) — [details](changelog/2026-12-03-admin-customers-membership.md)

### Bug Fixes

* stop the admin Customers list showing paying members as Free Plan ([ec806c3](https://adl.github.com/adl-developer/kinkane-backend/commit/ec806c3ced9de763a499961b4a5b71dd7ea28d8b)) — [details](changelog/2026-12-03-admin-customers-membership.md)


## 2026-11-30

### Features

* report server errors, slow requests and logs to Sentry ([2e2bbfc](https://adl.github.com/adl-developer/kinkane-backend/commit/2e2bbfca2a6e2512f4f4204e20cef2868050f5f9)) — [details](changelog/2026-11-30-sentry-error-monitoring.md)

### Bug Fixes

* alert when emails are dropped and stop bursts exceeding Resend's send limit ([d5d863e](https://adl.github.com/adl-developer/kinkane-backend/commit/d5d863e7dfd4401a4219b3c44b2e0db1e7e3957b)) — [details](changelog/2026-11-30-email-failures-sentry-alerts.md)


## 2026-11-28

### Bug Fixes

* stop slow database queries from running for minutes and overloading the database ([d5d6a7b](https://adl.github.com/adl-developer/kinkane-backend/commit/d5d6a7b072c5698f5af81fed36afd09a2e260eca)) — [details](changelog/2026-11-28-database-queries-time-out.md)


## 2026-11-26

### Features

* let each admin referral tile open the list behind its number ([2d75b4a](https://adl.github.com/adl-developer/kinkane-backend/commit/2d75b4a0ad7caeb47ae89b8f8696c9d481f032a9)) — [details](changelog/2026-11-26-admin-referral-tile-drilldowns.md)

### Bug Fixes

* show admin Travellers' Sent as at least their signups ([89de1b3](https://adl.github.com/adl-developer/kinkane-backend/commit/89de1b394e3579d22b1bdd911f47f565ac20af77)) — [details](changelog/2026-11-26-admin-referral-tile-drilldowns.md)
* never show referral Sent below signups ([a461c52](https://adl.github.com/adl-developer/kinkane-backend/commit/a461c527414c7436b86b07acd0aa35ae503010e9)) — [details](changelog/2026-11-26-admin-referral-tile-drilldowns.md)


## 2026-11-25

### Features

* show each user their own figures on the referral Analytics screen ([4ecdf15](https://adl.github.com/adl-developer/kinkane-backend/commit/4ecdf1512926decd1b47156b26f78b10db4a6665)) — [details](changelog/2026-11-25-referral-analytics-per-user.md)

### Bug Fixes

* show not-yet-published books at the end of shop search results ([45b00c4](https://adl.github.com/adl-developer/kinkane-backend/commit/45b00c4965813e2cfcdf01636c381decd289f76a)) — [details](changelog/2026-11-25-shop-search-forthcoming-books.md)
* let search find books that are not published yet ([5f03198](https://adl.github.com/adl-developer/kinkane-backend/commit/5f031984873a049b1a6a5442b1e2e938424bdb49)) — [details](changelog/2026-11-25-search-forthcoming-books.md)
* stop the nightly preference history cleanup from failing every run ([1744b2c](https://adl.github.com/adl-developer/kinkane-backend/commit/1744b2ceac2f0eed8f47b425ba6bfc6989354caf))


## 2026-11-10

### Features

* email website subscribers a week before every renewal ([7cb6f50](https://adl.github.com/adl-developer/kinkane-backend/commit/7cb6f501cfdd74914e122c96f7bbe9f446fb1941)) — [details](changelog/2026-11-10-cancel-pending-plan-change.md)
* give each account the founding price for one billing period, once ([807badf](https://adl.github.com/adl-developer/kinkane-backend/commit/807badf90c10f4c3ba52d81506d6542bf833eb08)) — [details](changelog/2026-11-10-founding-price-one-period-once.md)
* let subscribers cancel a pending plan switch, and require it before changing plan again ([f061061](https://adl.github.com/adl-developer/kinkane-backend/commit/f06106121dd4a24a61a9c4173d860bf415c33c5d)) — [details](changelog/2026-11-10-cancel-pending-plan-change.md)

### Bug Fixes

* make renewal reminders always quote the right price and plan ([1591392](https://adl.github.com/adl-developer/kinkane-backend/commit/1591392d986a773cf0535df093d2951fa64b6e07)) — [details](changelog/2026-11-10-renewal-reminder-emails.md)
* keep plan-switch records accurate when subscriptions end or change at the same time ([0d58ce8](https://adl.github.com/adl-developer/kinkane-backend/commit/0d58ce83b3a475021acd394a6ba818bc897e3d34)) — [details](changelog/2026-11-10-cancel-pending-plan-change.md)


## 2026-11-09

### Features

* give every account the founding price for its first three months ([95b5c65](https://adl.github.com/adl-developer/kinkane-backend/commit/95b5c652c045b91f1642b157e9b98cde4bce45c7)) — [details](changelog/2026-11-09-founding-price-per-account.md)

### Bug Fixes

* keep existing founding members on their old timing and make the founding switch-over reliable ([2e6daab](https://adl.github.com/adl-developer/kinkane-backend/commit/2e6daab0c8d6722855abe42f9ac1fa78db5e4783)) — [details](changelog/2026-11-09-founding-price-per-account.md)


## 2026-11-07

### Features

* email people when their account, group or content is restored ([1851ca9](https://adl.github.com/adl-developer/kinkane-backend/commit/1851ca9fa29d5067506c77c072c1f9328b6050d6)) — [details](changelog/2026-11-07-restored-emails.md)


## 2026-10-26

### Features

* create the Author Digital Labs admin account automatically on deploy ([bc0893b](https://adl.github.com/adl-developer/kinkane-backend/commit/bc0893be3b1f115730c59ba800ccb0579eababe1)) — [details](changelog/2026-10-26-admin-seed-author-digital-labs.md)


## 2026-10-24

### Features

* community search finds posts by what people said in the comments ([b4fb99e](https://adl.github.com/adl-developer/kinkane-backend/commit/b4fb99e314d01cfb828835273beff2d08232159a)) — [details](changelog/2026-10-24-community-search-comments.md)
* email the customer when their blacklist is lifted ([5391bf5](https://adl.github.com/adl-developer/kinkane-backend/commit/5391bf59c12799fc7b4f0e8843fc2ff86c8efefd)) — [details](changelog/2026-10-24-account-blacklisted-email.md)
* email the team whenever someone reports a user, a post or comment, or a group ([21ff08d](https://adl.github.com/adl-developer/kinkane-backend/commit/21ff08d4bd6e78edc59f9d1c110ed0fcea7466f2)) — [details](changelog/2026-10-24-blacklisted-owner-groups-kinkane-admin.md)
* hand a blacklisted owner's groups to Kinkané Admin and tell contactus@kinkane.app ([fd75040](https://adl.github.com/adl-developer/kinkane-backend/commit/fd75040d819d33f8194aed397b59e94cb31c3390)) — [details](changelog/2026-10-24-blacklisted-owner-groups-kinkane-admin.md)
* email blacklisted accounts why they were blocked, with a one-tap appeal ([57aa5d0](https://adl.github.com/adl-developer/kinkane-backend/commit/57aa5d0e68482330e7e88c7dce812d0d8a8b7250)) — [details](changelog/2026-10-24-account-blacklisted-email.md)
* stop a blacklisted customer buying as a guest under their own email ([a41b194](https://adl.github.com/adl-developer/kinkane-backend/commit/a41b1944eb5d67b4622bcd4b8db0410e875e327c)) — [details](changelog/2026-10-24-blacklisted-owner-groups-kinkane-admin.md)
* refuse community features to a blacklisted account for the rest of its sign-in ([2b30ac2](https://adl.github.com/adl-developer/kinkane-backend/commit/2b30ac2b2d06810d51d83c47b879941201d00969)) — [details](changelog/2026-10-24-moderation-emails-designs-appeal.md)
* make a blacklisted account's profile and activity disappear for everyone else ([c292250](https://adl.github.com/adl-developer/kinkane-backend/commit/c292250740fc3072658c70512038fa0ea0847f48)) — [details](changelog/2026-10-24-blacklisted-owner-groups-kinkane-admin.md)
* make the content-removed and group-blacklisted emails match the designs, with a one-tap appeal ([52cef6b](https://adl.github.com/adl-developer/kinkane-backend/commit/52cef6b8c7cf4ad0cbed085612e00299d04fada7)) — [details](changelog/2026-10-24-blacklisted-owner-groups-kinkane-admin.md)
* remove reported posts, reviews and comments for their author too ([1a94cb5](https://adl.github.com/adl-developer/kinkane-backend/commit/1a94cb570693bfec7710232d13cbec7cb0ff7f05)) — [details](changelog/2026-10-24-removed-content-gone-for-author.md)
* let moderators hide reported posts and comments and blacklist reported groups ([b61aafb](https://adl.github.com/adl-developer/kinkane-backend/commit/b61aafbad97d4ca53f86dc5b2e429f090b2c04f5)) — [details](changelog/2026-10-24-moderation-screen-tabs-hide-blacklist-group.md)

### Bug Fixes

* keep title matches above comment-only matches in community search ([35aa391](https://adl.github.com/adl-developer/kinkane-backend/commit/35aa3910d607bce9def81de59bfb08b0e81f9e03)) — [details](changelog/2026-10-24-community-search-comments.md)
* community search stops matching on book blurbs, ISBNs and group descriptions ([938a2d4](https://adl.github.com/adl-developer/kinkane-backend/commit/938a2d4733b961828783409afbaeca0a2144b1b9)) — [details](changelog/2026-10-24-community-search-comments.md)
* notify people mentioned in a comment once a moderator unhides it ([8296755](https://adl.github.com/adl-developer/kinkane-backend/commit/8296755513a41903826a126a3635664f69ff257f)) — [details](changelog/2026-10-24-moderation-screen-tabs-hide-blacklist-group.md)
* let App Store purchases verify before the app is live on the App Store ([fc235a0](https://adl.github.com/adl-developer/kinkane-backend/commit/fc235a0bbb1260663be5192395ac416fd2e14e72)) — [details](changelog/2026-10-24-removed-content-gone-for-author.md)


## 2026-10-23

### Features

* show people you've blocked with their reader type and shelf, as the design does ([e55d7ff](https://adl.github.com/adl-developer/kinkane-backend/commit/e55d7ff791833e82c4a747dd7782878634b7851c)) — [details](changelog/2026-10-23-blocked-profile-shelf.md)
* show moderators what a report is about in one place, with the text of reported posts ([804c7e8](https://adl.github.com/adl-developer/kinkane-backend/commit/804c7e8fc232e85964a3f43c0e97ab8ff22b9c7d)) — [details](changelog/2026-10-23-library-reset-linked-sign-in.md)
* let people report abusive comments under community posts ([f15f221](https://adl.github.com/adl-developer/kinkane-backend/commit/f15f22199dedd71403cf86782771652b35bbd173)) — [details](changelog/2026-10-23-report-post-comments.md)
* let you find people you've blocked in search so you can unblock them ([50ab0a5](https://adl.github.com/adl-developer/kinkane-backend/commit/50ab0a5e898e233fa293afa4228f60e8f1e834b6)) — [details](changelog/2026-10-23-find-blocked-users-search.md)
* let people block other users ([71f217b](https://adl.github.com/adl-developer/kinkane-backend/commit/71f217b7937b579021ea6f86b5d7e8d1c4063344)) — [details](changelog/2026-10-23-block-users.md)
* let Google and Apple users delete their account by signing in again ([bec4d62](https://adl.github.com/adl-developer/kinkane-backend/commit/bec4d62828125aaf87c7781206e34a0847f3bc03)) — [details](changelog/2026-10-23-library-reset-linked-sign-in.md)

### Bug Fixes

* stop someone with a stolen session clearing another user's shelf ([c64e3bf](https://adl.github.com/adl-developer/kinkane-backend/commit/c64e3bf5c765337ca35e545162a161ea7e96e717)) — [details](changelog/2026-10-23-library-reset-linked-sign-in.md)
* limit account deletion attempts to 10 an hour per account ([f6b82c7](https://adl.github.com/adl-developer/kinkane-backend/commit/f6b82c7dc5d83a597df8d4cc407e93bd486b6e05)) — [details](changelog/2026-10-23-social-account-deletion.md)


## 2026-10-22

### Features

* turn addresses typed without http:// or www. into links ([9f0ab9f](https://adl.github.com/adl-developer/kinkane-backend/commit/9f0ab9f22f1368f9230ffe4fba85c5e726cb01da)) — [details](changelog/2026-10-22-bare-domain-links.md)
* email the Kinkané team and the customer about each restock request ([7a3e726](https://adl.github.com/adl-developer/kinkane-backend/commit/7a3e7260dc996b57def15346f17033dacf4292cf)) — [details](changelog/2026-10-22-restock-request-emails.md)

### Bug Fixes

* stop community search returning loosely related people, groups and posts ([51ce619](https://adl.github.com/adl-developer/kinkane-backend/commit/51ce6194a942739f98c38c60dbf142e5c42b6a08)) — [details](changelog/2026-10-22-community-fuzzy-threshold.md)
* send the restock team email to the admin console, with the book's ISBN, and update the customer's wording ([530e0ef](https://adl.github.com/adl-developer/kinkane-backend/commit/530e0ef7eaa73754881069b8841e3e85d9831f84)) — [details](changelog/2026-10-22-restock-email-links.md)


## 2026-10-19

### Features

* let customers request a restock of out-of-stock books, and list the requests in the admin console ([66e96f5](https://adl.github.com/adl-developer/kinkane-backend/commit/66e96f527e6586395c6be74c3f9ebdc72bf70c74)) — [details](changelog/2026-10-19-admin-customer-totals.md)
* admins can see referral competition analytics and every Traveller ([6dd020f](https://adl.github.com/adl-developer/kinkane-backend/commit/6dd020ffe6f5de9eb50476abc54d5f6953c606a8)) — [details](changelog/2026-10-19-admin-referral-analytics.md)

### Bug Fixes

* refuse restock requests for books that can never come back, and keep customer text out of the admin bell ([115859c](https://adl.github.com/adl-developer/kinkane-backend/commit/115859c0d39d0aec07273bb593e7272fe2c621c7)) — [details](changelog/2026-10-19-admin-customer-totals.md)
* admin Customers search treats % and _ as ordinary characters ([dbc82f0](https://adl.github.com/adl-developer/kinkane-backend/commit/dbc82f010f4ca387376b0b6e5b1bd097659a4475)) — [details](changelog/2026-10-19-admin-customer-totals.md)
* referral cumulative chart always ends at the signup total ([217942f](https://adl.github.com/adl-developer/kinkane-backend/commit/217942f443117bb0ab8d470185ac88faeeb86451)) — [details](changelog/2026-10-19-referral-cumulative-chart.md)
* admin Customers screen shows each customer's real orders and spend ([c3490e4](https://adl.github.com/adl-developer/kinkane-backend/commit/c3490e4106ddfcffd4e3a5ef4581bd23bf14f0d5)) — [details](changelog/2026-10-19-admin-customer-totals.md)


## 2026-10-16

### Bug Fixes

* apostrophe search also covers people and groups, and drops stale cached results ([a77a523](https://adl.github.com/adl-developer/kinkane-backend/commit/a77a5237c5154c91c0dcd1aee4c8331e5549be03)) — [details](changelog/2026-10-16-search-curly-apostrophes.md)
* search finds books with an apostrophe whichever apostrophe you type ([a96af9b](https://adl.github.com/adl-developer/kinkane-backend/commit/a96af9bef1671cbd431c809f3fc8dd5955991c4b)) — [details](changelog/2026-10-16-search-curly-apostrophes.md)
* tell people their referral code is wrong instead of signing them up without it ([d106254](https://adl.github.com/adl-developer/kinkane-backend/commit/d106254dbfcb651a3c4114e576910ca0462992b4)) — [details](changelog/2026-10-16-referral-code-validation.md)


## 2026-10-15

### Features

* community search finds posts by what people wrote in them ([f45a183](https://adl.github.com/adl-developer/kinkane-backend/commit/f45a1831050debb0f6752a589647d1794eb6a193)) — [details](changelog/2026-10-15-community-search-post-text.md)
* unlock Plus for the App Store Founding Member products ([5fb432f](https://adl.github.com/adl-developer/kinkane-backend/commit/5fb432f94c694a69da3cf0d2696d82c54e104f89)) — [details](changelog/2026-10-15-apple-founding-member-products.md)
* show short links on www.kinkane.app/s/ instead of the API-only /l/ path ([c185df9](https://adl.github.com/adl-developer/kinkane-backend/commit/c185df9a79d31ca45493937901fc9b794df055d9)) — [details](changelog/2026-10-15-google-sign-in-long-profile-photo.md)

### Bug Fixes

* searching books or authors for % or _ no longer matches everything ([37fd8b5](https://adl.github.com/adl-developer/kinkane-backend/commit/37fd8b50fda35caa39bfc4bf398e63060e9e2a11)) — [details](changelog/2026-10-15-google-sign-in-long-profile-photo.md)
* Google sign-in no longer fails for people with long profile photo links ([5496bc7](https://adl.github.com/adl-developer/kinkane-backend/commit/5496bc72580ae9db87d788cdc3fe6fbb3c25d5c1)) — [details](changelog/2026-10-15-google-sign-in-long-profile-photo.md)
* stop searches for common words filling the server log ([22306b5](https://adl.github.com/adl-developer/kinkane-backend/commit/22306b57f20d331175c844e9b9281ed7b4615809)) — [details](changelog/2026-10-15-community-search-post-text.md)
* post search keeps the old order for book-title matches ([f3566a8](https://adl.github.com/adl-developer/kinkane-backend/commit/f3566a81131e5c4d4833f3aaac5c70eeacc91b32)) — [details](changelog/2026-10-15-post-search-title-order.md)
* post search handles phone punctuation, curly quotes and a leading dash ([d463da6](https://adl.github.com/adl-developer/kinkane-backend/commit/d463da6985eabd13bac6bdfe90f403f0e836d94b)) — [details](changelog/2026-10-15-post-search-phone-punctuation.md)
* searching for % or _ no longer returns every person or group ([580a62b](https://adl.github.com/adl-developer/kinkane-backend/commit/580a62bb917d471dccf14eb88935d0ef4c8bbdb5)) — [details](changelog/2026-10-15-google-sign-in-long-profile-photo.md)
* only grant App Store Founding Member status inside the offer window, and keep it honest ([7dc3052](https://adl.github.com/adl-developer/kinkane-backend/commit/7dc30520454c8009db084ce06071b5997a1e65f7)) — [details](changelog/2026-10-15-apple-founding-member-products.md)
* make links in posts safer to block and stop them breaking mentions, edits and quoted links ([84dd6b5](https://adl.github.com/adl-developer/kinkane-backend/commit/84dd6b504148f98489ddbea6868492010660b38f)) — [details](changelog/2026-10-15-short-links-on-kinkane-domain.md)


## 2026-10-14

### Features

* turn web addresses in posts, comments and reviews into tappable short links ([c4bb1ad](https://adl.github.com/adl-developer/kinkane-backend/commit/c4bb1ad0f1ba44e75eda0422e467301eb1c214ad)) — [details](changelog/2026-10-14-short-links-in-posts-and-comments.md)
* let readers post about a book more than once, and mark edited posts and comments ([0da5a5a](https://adl.github.com/adl-developer/kinkane-backend/commit/0da5a5a4f7b67a3a8b86f01ae6317bc5f915c3f3)) — [details](changelog/2026-10-14-multiple-posts-per-book-edited-marker.md)
* new-book notifications never suggest a book you've already seen ([4e890b3](https://adl.github.com/adl-developer/kinkane-backend/commit/4e890b3a9f2fe9863250964185526f85c0244614)) — [details](changelog/2026-10-14-new-book-notifications-seen.md)

### Bug Fixes

* stop double-tapped posts from appearing twice, and keep friend reviews and "Edited" marks accurate ([ad827cd](https://adl.github.com/adl-developer/kinkane-backend/commit/ad827cd08b444423db19245bbb0a7228129c3107)) — [details](changelog/2026-10-14-short-links-in-posts-and-comments.md)
* stop retaking the quiz from sending a new-book notification ([a54bb5b](https://adl.github.com/adl-developer/kinkane-backend/commit/a54bb5babbea83e6b35355d665596c5ca33a9280)) — [details](changelog/2026-10-14-new-book-notifications-seen.md)


## 2026-10-13

### Features

* store publisher reviews as plain text instead of HTML ([ea5fc98](https://adl.github.com/adl-developer/kinkane-backend/commit/ea5fc9880baa9490fb8d20b4e6683a26ec701e80)) — [details](changelog/2026-10-13-plain-text-book-descriptions.md)
* book pages show descriptions as plain text instead of HTML ([244c474](https://adl.github.com/adl-developer/kinkane-backend/commit/244c474caab4a3073cb2b083300bd26d7c09e835)) — [details](changelog/2026-10-13-plain-text-book-descriptions.md)
* show review quotes and awards from the publisher's own description on book pages ([9eb1f9a](https://adl.github.com/adl-developer/kinkane-backend/commit/9eb1f9ab32cf2d9606145bb5690c39d275c8a4b2)) — [details](changelog/2026-10-13-publisher-reviews-from-descriptions.md)


## 2026-10-12

### Features

* let admins reset a forgotten console password by email ([19a73ca](https://adl.github.com/adl-developer/kinkane-backend/commit/19a73ca2ec0b30d80da9b1fb74fc02b1297c283d)) — [details](changelog/2026-10-12-admins-reset-forgotten-password.md)

### Bug Fixes

* sign out old admin sessions on a password change and harden the reset flow ([e49b983](https://adl.github.com/adl-developer/kinkane-backend/commit/e49b98391eb86db820381b11ecf86cf46df73a5a)) — [details](changelog/2026-10-12-admins-reset-forgotten-password.md)
* let people send a follow request back while one from the other person is still waiting ([4e14428](https://adl.github.com/adl-developer/kinkane-backend/commit/4e14428385743a934e3dd12f561cdd503fe5172c)) — [details](changelog/2026-10-12-allow-follow-request-back-while-pending.md)
* quiz recommendations always fill to 50 books ([15883fa](https://adl.github.com/adl-developer/kinkane-backend/commit/15883fa112c084a3877e77c43fd1da8c7948c918)) — [details](changelog/2026-10-12-quiz-always-fills-fifty-books.md)


## 2026-10-11

### Features

* let the app upload profile and group photos with a server-signed Cloudinary upload ([75ea452](https://adl.github.com/adl-developer/kinkane-backend/commit/75ea4522801764675ed3868534c0c1fb960d51fd)) — [details](changelog/2026-10-11-full-sign-up-date.md)
* show the full date someone joined on profiles, not just the year ([c905a3b](https://adl.github.com/adl-developer/kinkane-backend/commit/c905a3b752e6eae4b7fa0b4f5fc3754453aef10f)) — [details](changelog/2026-10-11-full-sign-up-date.md)
* show where you stand with each person in community search ([29e2c19](https://adl.github.com/adl-developer/kinkane-backend/commit/29e2c19317de4a3fadfe86592ad0810b7145e580)) — [details](changelog/2026-10-11-reading-post-optional-rating.md)
* let people you've accepted as followers open any single book from your shelf, even a private one ([01077fb](https://adl.github.com/adl-developer/kinkane-backend/commit/01077fb69068b10ed40049b87f823c6863d59af6)) — [details](changelog/2026-10-11-search-people-follow-status.md)

### Bug Fixes

* let readers post about a book they're still reading without rating it ([d074d0d](https://adl.github.com/adl-developer/kinkane-backend/commit/d074d0da57009a6e5516f553093b1b98c4a6161b)) — [details](changelog/2026-10-11-reading-post-optional-rating.md)
* photo uploads only change a photo once it's saved, and iPhone photos show everywhere ([8207e74](https://adl.github.com/adl-developer/kinkane-backend/commit/8207e74cf640fb425ea42cf5cc36ea13c043bc54)) — [details](changelog/2026-10-11-reading-post-optional-rating.md)
* show email verification codes on one line so they're easy to copy ([fde136f](https://adl.github.com/adl-developer/kinkane-backend/commit/fde136fb3f800f44651193085a16c500d33c5d2a)) — [details](changelog/2026-10-11-reading-post-optional-rating.md)


## 2026-10-10

### Features

* add an Owned section to the bookshelf alongside Favourites ([6a1161a](https://adl.github.com/adl-developer/kinkane-backend/commit/6a1161af4a9788cc3069af02866a86b9e2ad6373)) — [details](changelog/2026-10-10-shelf-owned-section.md)

### Bug Fixes

* make a friend's book page respect their shelf privacy and stop it showing private reviews ([aff0b6b](https://adl.github.com/adl-developer/kinkane-backend/commit/aff0b6bd0cfc6ec104eee8b375c06742dab3f72b)) — [details](changelog/2026-10-10-friend-book-shelf-privacy.md)


## 2026-10-09

### Features

* give every reader an @username and let people mention each other anywhere they write ([3095e3f](https://adl.github.com/adl-developer/kinkane-backend/commit/3095e3f597d132ba6f5d17c8fd5fe73e85c07fc3)) — [details](changelog/2026-10-09-usernames-and-mentions.md)
* let group members invite anyone on the app, not only friends ([bc3ff51](https://adl.github.com/adl-developer/kinkane-backend/commit/bc3ff5124f5e98e16d1da69d0608cca004b0a776)) — [details](changelog/2026-10-09-usernames-and-mentions.md)
* show every reader's reviews on a book, with yours pinned first ([84ec2c4](https://adl.github.com/adl-developer/kinkane-backend/commit/84ec2c4735cdb34799a875bbc7161e1fb8cbdae0)) — [details](changelog/2026-10-09-book-reviews-list.md)

### Bug Fixes

* harden the book reviews list against deep paging and leaked errors ([5d4d069](https://adl.github.com/adl-developer/kinkane-backend/commit/5d4d069ad109bb5c74f7f3fcec5742878f3bd297)) — [details](changelog/2026-10-09-book-reviews-list.md)


## 2026-10-07

### Bug Fixes

* stop recommending other editions and same-author titles of books you picked ([bae309f](https://adl.github.com/adl-developer/kinkane-backend/commit/bae309f6a48b1ae57617695ed96d8b154258ee9c)) — [details](changelog/2026-10-07-hide-other-editions-same-author-titles.md)
* let the app send any number of genres at onboarding ([60f6411](https://adl.github.com/adl-developer/kinkane-backend/commit/60f6411a9d7d4654ef6b8082ab35916457a0e1b0)) — [details](changelog/2026-10-07-genres-no-limit.md)
* accept any genre label at onboarding, capped at 3 ([4ed04cb](https://adl.github.com/adl-developer/kinkane-backend/commit/4ed04cbf2a319604183ec88d5ba1ef84f148af10)) — [details](changelog/2026-10-07-genres-no-limit.md)


## 2026-10-06

### Features

* books picked in the quiz go to Want to Read instead of being liked ([bc10dc4](https://adl.github.com/adl-developer/kinkane-backend/commit/bc10dc424560d84117b79ff529c76aa6cbd4040e)) — [details](changelog/2026-10-06-quiz-picks-want-to-read.md)
* show readers their own rating and review on every book ([cdd0ab8](https://adl.github.com/adl-developer/kinkane-backend/commit/cdd0ab845e9a6ff7e638ece95ceb1887e78f0542)) — [details](changelog/2026-10-06-my-review-on-every-book.md)
* notifications stay until cleared, and friend requests can be marked read ([4237d1e](https://adl.github.com/adl-developer/kinkane-backend/commit/4237d1ee4f05a8947d6c55472658526f6c742184)) — [details](changelog/2026-10-06-friend-request-notification-sync.md)
* start recording friend requests as notifications, ready to show next release ([764acc7](https://adl.github.com/adl-developer/kinkane-backend/commit/764acc7902cadef2984505ceb70e1e8ba709d827)) — [details](changelog/2026-10-06-friend-request-notification-sync.md)


## 2026-10-05

### Features

* new wording for referral invites during the Around the World campaign ([eacdbb0](https://adl.github.com/adl-developer/kinkane-backend/commit/eacdbb02484cead9257afed6882428aff54b4d45)) — [details](changelog/2026-10-05-apple-in-app-purchase-plus.md)
* let people buy Kinkané Plus inside the iPhone app through the App Store ([2040b8f](https://adl.github.com/adl-developer/kinkane-backend/commit/2040b8f9c508fde56a075bd957a37e81388f27e1)) — [details](changelog/2026-10-05-apple-in-app-purchase-plus.md)

### Bug Fixes

* quiz answers now save for readers who signed up before taking it ([b342ec7](https://adl.github.com/adl-developer/kinkane-backend/commit/b342ec7abd6d92a1f9f128d34897a2d6b7672f5c)) — [details](changelog/2026-10-05-quiz-after-signup-saves-preferences.md)
* new book pick notifications no longer name the book ([fe20f38](https://adl.github.com/adl-developer/kinkane-backend/commit/fe20f38b22b74ab50d5394549b53c332595dedf4)) — [details](changelog/2026-10-05-feeds-only-in-stock-books.md)
* keep web and App Store memberships from overriding each other, and stop losing Apple updates ([67cd0d6](https://adl.github.com/adl-developer/kinkane-backend/commit/67cd0d63295e6c3bc9378ff22afb44f2bb9a3e28)) — [details](changelog/2026-10-05-apple-in-app-purchase-plus.md)
* recommendations only show books that are in stock right now ([f1ed938](https://adl.github.com/adl-developer/kinkane-backend/commit/f1ed938a9662986f9b7b88c06834c2cc5be96a80)) — [details](changelog/2026-10-05-feeds-only-in-stock-books.md)
* search and other editions only show sellable books ([db5da12](https://adl.github.com/adl-developer/kinkane-backend/commit/db5da124343634f858291e5d3fe22bb3da466c06)) — [details](changelog/2026-10-05-feeds-only-in-stock-books.md)


## 2026-10-04

### Bug Fixes

* stop hiding sequels of a book you've read, and catch more of its editions ([eb53896](https://adl.github.com/adl-developer/kinkane-backend/commit/eb538968d19c30fc9fc5418e9ed808605f6f0a1d)) — [details](changelog/2026-10-04-quiz-hides-books-already-read.md)
* stop co-written and specially-labelled editions of books you've read slipping back into recommendations ([0dc56ba](https://adl.github.com/adl-developer/kinkane-backend/commit/0dc56ba7a2edc42b2893a78278df209320f0ec9e)) — [details](changelog/2026-10-04-quiz-hides-books-already-read.md)
* keep every edition of a book you've already read out of your quiz results ([5c1a6c8](https://adl.github.com/adl-developer/kinkane-backend/commit/5c1a6c8f11454fe018fbe594143a5a1a8f7b4246)) — [details](changelog/2026-10-04-quiz-hides-books-already-read.md)
* search shows each book once, in its best edition ([1073c67](https://adl.github.com/adl-developer/kinkane-backend/commit/1073c67c3aba372d1b1a20882812d121db08a137)) — [details](changelog/2026-10-04-search-one-edition-per-book.md)


## 2026-10-03

### Bug Fixes

* stop delisted books being added to a book club's shelf ([258e9f4](https://adl.github.com/adl-developer/kinkane-backend/commit/258e9f46354f8e6c369b68a596fd44f5a5440329)) — [details](changelog/2026-10-03-group-comment-report-privacy.md)
* stop comment reports revealing who wrote what in private book clubs ([2fd0ffe](https://adl.github.com/adl-developer/kinkane-backend/commit/2fd0ffe6a9b7ad560075f8dfb73e4de3141f3f22)) — [details](changelog/2026-10-03-group-comment-report-privacy.md)


## 2026-10-02

### Features

* give book clubs a shared bookshelf and a discussion ([223f8a5](https://adl.github.com/adl-developer/kinkane-backend/commit/223f8a5d70a072920b5bd933dc0e6bb052f2c140)) — [details](changelog/2026-10-02-group-bookshelf.md)

### Bug Fixes

* stop people who left a private book club from deleting their old comments there ([e6e882e](https://adl.github.com/adl-developer/kinkane-backend/commit/e6e882e72eb727ce90625ee1f8644d0d4d3df051)) — [details](changelog/2026-10-02-group-bookshelf.md)


## 2026-09-30

### Features

* send every link that should open the app under kinkane.app/redirect ([9439426](https://adl.github.com/adl-developer/kinkane-backend/commit/943942685b5a98ed479316bfceccb5468c3843b7)) — [details](changelog/2026-09-30-app-links-redirect-prefix.md)

### Bug Fixes

* send Stripe checkout returns to their plain pages, without /redirect ([0208969](https://adl.github.com/adl-developer/kinkane-backend/commit/0208969610919a057eba06792566d73f98d8d580)) — [details](changelog/2026-09-30-app-links-redirect-prefix.md)


## 2026-09-29

### Features

* shop only lists books you can buy, with ones restricted in your country last ([6693de9](https://adl.github.com/adl-developer/kinkane-backend/commit/6693de9f86796667066e2cb13a7fcc3410b47976)) — [details](changelog/2026-09-29-shop-hides-unsellable-books-restricted-titles-last.md)
* let customers buy books that are only restricted in other countries ([c18e88d](https://adl.github.com/adl-developer/kinkane-backend/commit/c18e88d39258571ed55931d09e009ea57fe1c4d5)) — [details](changelog/2026-09-29-books-restricted-elsewhere-can-be-bought.md)

### Bug Fixes

* shop shows the edition you can buy first, not one restricted in your country ([2ed136a](https://adl.github.com/adl-developer/kinkane-backend/commit/2ed136ab5ce9f88698f6bb69dd53a7054157e452)) — [details](changelog/2026-09-29-books-restricted-elsewhere-can-be-bought.md)


## 2026-09-28

### Features

* show accepted follow requests and new recommendations in the notifications list ([421cdab](https://adl.github.com/adl-developer/kinkane-backend/commit/421cdab4deb85712ec1abf30c4ce2c3e9c66d8e0)) — [details](changelog/2026-09-28-follow-accepted-and-recommendations-in-notifications.md)
* stop a follow request going back to someone who already sent you one ([e0fdbfc](https://adl.github.com/adl-developer/kinkane-backend/commit/e0fdbfc2fb51492bde13937b07f130d2d31606af)) — [details](changelog/2026-09-28-follow-accepted-and-recommendations-in-notifications.md)
* show the reader type's tagline straight after the quiz, not only on later screens ([8648b9f](https://adl.github.com/adl-developer/kinkane-backend/commit/8648b9f8692c332d772fd6668b6e887667788871)) — [details](changelog/2026-09-28-book-editions-hardback-first-no-duplicate-recommendations.md)

### Bug Fixes

* spell Kinkané with its accent in push notifications and the email sender name ([ae256c6](https://adl.github.com/adl-developer/kinkane-backend/commit/ae256c683ae161efa8a1358d2d1d9ab607199564)) — [details](changelog/2026-09-28-follow-accepted-and-recommendations-in-notifications.md)
* search shows every edition hardback first, and recommendations never repeat a book ([4119cf8](https://adl.github.com/adl-developer/kinkane-backend/commit/4119cf893543504a8045d9822098d6eeec3f02cb)) — [details](changelog/2026-09-28-book-editions-hardback-first-no-duplicate-recommendations.md)
* let author search return every matching name, not just the first few ([92356d2](https://adl.github.com/adl-developer/kinkane-backend/commit/92356d2e037bfda7029dbd591ed7184bdf819dac)) — [details](changelog/2026-09-28-author-search-every-matching-name.md)
* stop a trailing comma from changing author search results ([2b9c22d](https://adl.github.com/adl-developer/kinkane-backend/commit/2b9c22d6da0c473b65a10427db5e5a38e4759be6)) — [details](changelog/2026-09-28-follow-accepted-and-recommendations-in-notifications.md)
* find authors whatever order or punctuation their name is typed in ([efc8f5d](https://adl.github.com/adl-developer/kinkane-backend/commit/efc8f5d2a319cf32dd747ea7112d096b1440590e)) — [details](changelog/2026-09-28-author-search-any-word-order.md)
* rebuild author-name search indexes that older databases never picked up ([6ad97c4](https://adl.github.com/adl-developer/kinkane-backend/commit/6ad97c42c4f63c21be13b435aff3bb182995fef9)) — [details](changelog/2026-09-28-author-search-every-matching-name.md)


## 2026-09-26

### Features

* return each reader type's tagline alongside it ([96d0a8f](https://adl.github.com/adl-developer/kinkane-backend/commit/96d0a8f57f493aaf85cb97b982bd2d1436017712)) — [details](changelog/2026-09-26-reader-type-tagline.md)
* give each preference screen its own history, shaped like the screen ([4048fa1](https://adl.github.com/adl-developer/kinkane-backend/commit/4048fa121a3e222b6201267f541a4958f45bfc6a)) — [details](changelog/2026-09-26-preference-history-by-section.md)
* let the app show preference history one section at a time ([836a0f0](https://adl.github.com/adl-developer/kinkane-backend/commit/836a0f053e01cf3699081cc590e7e2b64d7aadf5)) — [details](changelog/2026-09-26-preference-history-by-section.md)

### Bug Fixes

* apply the quiz duplicate-book check to recommendations ([be051c1](https://adl.github.com/adl-developer/kinkane-backend/commit/be051c1fd576adc250f6d3ac0ebfad90d7140a35)) — [details](changelog/2026-09-26-quiz-duplicate-books.md)
* stop the quiz showing the same book twice under slightly different titles ([7ff2c43](https://adl.github.com/adl-developer/kinkane-backend/commit/7ff2c43b4a1a8f21c447eaf490a85b25e5f4a127)) — [details](changelog/2026-09-26-quiz-duplicate-books.md)


## 2026-09-24

### Features

* move a reader's type when they retake the quiz ([b38819d](https://adl.github.com/adl-developer/kinkane-backend/commit/b38819dd65e52e843797dc0e05fa039f680035ad)) — [details](changelog/2026-09-24-retake-updates-reader-type.md)


## 2026-09-22

### Features

* show the book clubs another reader belongs to on their profile ([816efb2](https://adl.github.com/adl-developer/kinkane-backend/commit/816efb24c60119273a233886c1a941477aa4caa4)) — [details](changelog/2026-09-22-book-available-quantity.md)
* add author biographies to book pages, from BDS ([25da942](https://adl.github.com/adl-developer/kinkane-backend/commit/25da9421897587ab832ab2bdf77696360a6f76bd)) — [details](changelog/2026-09-22-bds-author-bios-and-reviews.md)
* list each top-level genre once, and let a genre filter everything under it ([bc229bd](https://adl.github.com/adl-developer/kinkane-backend/commit/bc229bdf7b6829151927759ce1d28d0dd9cfee70)) — [details](changelog/2026-09-22-genres-list-top-level-filter-whole-family.md)
* show only the top-level genre name on books ([adbed6b](https://adl.github.com/adl-developer/kinkane-backend/commit/adbed6b9b8b51462fb9361f473ff910dfd58dee9)) — [details](changelog/2026-09-22-top-level-genre-names.md)
* show one edition per title, paperback first, across the book listings ([f395bf8](https://adl.github.com/adl-developer/kinkane-backend/commit/f395bf8254e7b613481acfd23821d4c6dd435350)) — [details](changelog/2026-09-22-paperback-first-editions.md)
* show and charge every price in pounds, exactly as Gardners supplies it ([58ee3a0](https://adl.github.com/adl-developer/kinkane-backend/commit/58ee3a0b8cf6b1a404cec662aa233b1775d32255)) — [details](changelog/2026-09-22-bds-author-bios-and-reviews.md)
* show how many copies of a book can be bought on every book response ([43f6410](https://adl.github.com/adl-developer/kinkane-backend/commit/43f6410eae3065bf4f997a8f3b6f1b6a5ebc3af0)) — [details](changelog/2026-09-22-book-available-quantity.md)
* show press review quotes on book pages ([73a34ef](https://adl.github.com/adl-developer/kinkane-backend/commit/73a34ef64cc91bf14d8f89acff94dc7f90a0423e)) — [details](changelog/2026-09-22-book-listing-review-fixes.md)

### Bug Fixes

* stop book listings skipping or repeating titles, and lead with in-stock editions ([01b3c71](https://adl.github.com/adl-developer/kinkane-backend/commit/01b3c7126ca986e572cf993332b0a9284726e26a)) — [details](changelog/2026-09-22-bds-author-bios-and-reviews.md)


## 2026-09-18

### Features

* let the moderation queue be filtered by what was reported ([83a8946](https://adl.github.com/adl-developer/kinkane-backend/commit/83a89464b51dd3bdfb314ee2f6b0a22acb7280d2)) — [details](changelog/2026-09-18-moderation-queue-both-targets.md)
* let readers report a book club ([f02d098](https://adl.github.com/adl-developer/kinkane-backend/commit/f02d098df7623461ef296d37a20523729831e393)) — [details](changelog/2026-09-18-moderation-queue-both-targets.md)
* show book clubs in search results ([0b4e737](https://adl.github.com/adl-developer/kinkane-backend/commit/0b4e737d46b10dd0c2443857f267a30544cf4dc3)) — [details](changelog/2026-09-18-groups-in-community-search.md)
* tell people when they are invited to a book club ([ac99e62](https://adl.github.com/adl-developer/kinkane-backend/commit/ac99e6272732602fd768403618ac50ce4ab49b3a)) — [details](changelog/2026-09-18-groups-in-community-search.md)
* let book club members invite their friends ([086ea3f](https://adl.github.com/adl-developer/kinkane-backend/commit/086ea3f324f56571db66ab14a1a3c3d515bf1d98)) — [details](changelog/2026-09-18-groups-in-community-search.md)
* let readers join, leave and see who is in a book club ([278d04f](https://adl.github.com/adl-developer/kinkane-backend/commit/278d04f1baec5a593d4e6ac89fbf5ad0a60dfb69)) — [details](changelog/2026-09-18-groups-in-community-search.md)
* let readers search for a book club by name or description ([4e700d2](https://adl.github.com/adl-developer/kinkane-backend/commit/4e700d2d920d3dffe8c9b7829ae13b954a2e0bcb)) — [details](changelog/2026-09-18-moderation-queue-both-targets.md)
* let readers create and manage book clubs ([8395414](https://adl.github.com/adl-developer/kinkane-backend/commit/8395414dc6efe4f9c787b7f47e293c2524c9ce06)) — [details](changelog/2026-09-18-report-a-group.md)

### Bug Fixes

* stop a blank group name and a long photo link from slipping through ([c725dec](https://adl.github.com/adl-developer/kinkane-backend/commit/c725dec577ec31b1c2d4490aba1bcc8cc5f14bf2)) — [details](changelog/2026-09-18-groups-in-community-search.md)


## 2026-09-17

### Features

* set recommendation weights as percentages that add up to 100 ([4747142](https://adl.github.com/adl-developer/kinkane-backend/commit/474714247909be590454e76bc534cc04961fbfda)) — [details](changelog/2026-09-17-weights-percentages.md)
* recommend books based on what readers' favourite books are about, not their titles ([b424953](https://adl.github.com/adl-developer/kinkane-backend/commit/b424953e53994c2d73444e1423e6ec79b2647f62)) — [details](changelog/2026-09-17-favourite-books-titles.md)

### Bug Fixes

* make the genre answer find novels and retune how close matches must be ([f4d24e8](https://adl.github.com/adl-developer/kinkane-backend/commit/f4d24e8bd50847e23cb9789a5ffa49b65c1d17a6)) — [details](changelog/2026-09-17-genre-novels-matches.md)


## 2026-09-15

### Features

* open the "Readers like you loved" rail to signed-out visitors ([b1c3a84](https://adl.github.com/adl-developer/kinkane-backend/commit/b1c3a8461923c7d68f53c2d188ac0c1696f92aa4)) — [details](changelog/2026-09-15-reader-type-feed.md)
* find the book when a search names both the title and the author ([3883799](https://adl.github.com/adl-developer/kinkane-backend/commit/38837999fbb4461f66ae67fce9167127660325b1)) — [details](changelog/2026-09-15-reader-type-feed.md)
* show readers the books that others with their reading profile loved ([3157830](https://adl.github.com/adl-developer/kinkane-backend/commit/315783091841727e232d570f73ed5506b0c1a038)) — [details](changelog/2026-09-15-reader-type-feed.md)
* allow tuning how much each quiz answer shapes a reader's recommendations ([6a5f86b](https://adl.github.com/adl-developer/kinkane-backend/commit/6a5f86bcf380dca1baebddd85727bc1e2cc8621a)) — [details](changelog/2026-09-15-recommendation-weights.md)


## 2026-09-10

### Features

* let customers track an order with the order number instead of a separate code ([9dee9a6](https://adl.github.com/adl-developer/kinkane-backend/commit/9dee9a630b23333b1ed105e54df2c2a65960ff2d)) — [details](changelog/2026-09-10-track-orders-by-order-number.md)


## 2026-09-08

### Features

* show the body and parameters of every request in the logs ([819914c](https://adl.github.com/adl-developer/kinkane-backend/commit/819914c4730e9cb5fd97862bebb8953fb2cc4c12)) — [details](changelog/2026-09-08-log-request-payloads.md)
* hide session tokens from every log line ([3b8bf38](https://adl.github.com/adl-developer/kinkane-backend/commit/3b8bf3895df1207fc8753b7ef07526c1e52e43a3)) — [details](changelog/2026-09-08-log-token-scrubber.md)

### Bug Fixes

* stop printing the guest's long access code in the order confirmation email ([385b52c](https://adl.github.com/adl-developer/kinkane-backend/commit/385b52c3d13ec06b126e399255116339a8fad935)) — [details](changelog/2026-09-08-order-email-drop-guest-token.md)
* send shop receipts to the address the buyer typed, not a placeholder ([4e81549](https://adl.github.com/adl-developer/kinkane-backend/commit/4e8154980ca7c5f44a78a4f5db483393aca1ca5e)) — [details](changelog/2026-09-08-guest-account-contact-email.md)
* harden the log scrubber against three coverage gaps ([ed7510a](https://adl.github.com/adl-developer/kinkane-backend/commit/ed7510a7d67fd97214b679be55ba7e0a5532c187)) — [details](changelog/2026-09-08-log-scrubber-hardening.md)
* only surface a 5xx to the client when it carries a machine-readable code ([e35e611](https://adl.github.com/adl-developer/kinkane-backend/commit/e35e61102a79f3cc2ccf8864593f4eac63140b86)) — [details](changelog/2026-09-08-other-editions-author-name-order.md)
* prefix inbound X-Request-Id values so they can't be spoofed ([cae705c](https://adl.github.com/adl-developer/kinkane-backend/commit/cae705cf93bcee11576a460f9b872dd1a8692aea)) — [details](changelog/2026-09-08-guest-account-contact-email.md)
* drop query strings from the request log so tokens can't sneak in ([0666da6](https://adl.github.com/adl-developer/kinkane-backend/commit/0666da6db53310ec139abcf80ebdb6d3ebbfa46b)) — [details](changelog/2026-09-08-log-strip-query-string.md)
* link other editions of a book even when the publisher differs ([fa86e2b](https://adl.github.com/adl-developer/kinkane-backend/commit/fa86e2bb3cabff6a65de5d1647d65afeee2b8759)) — [details](changelog/2026-09-08-other-editions-author-name-order.md)
* find other editions when an author's name is stored back to front ([2a0f519](https://adl.github.com/adl-developer/kinkane-backend/commit/2a0f5191128e682eb53a21e4f21fdc36cd865d0a)) — [details](changelog/2026-09-08-other-editions-author-name-order.md)


## 2026-09-07

### Bug Fixes

* stop the recommendation quiz returning a handful of books ([4935944](https://adl.github.com/adl-developer/kinkane-backend/commit/493594422ebfc4448899805e2b88fa5f5861c4a9)) — [details](changelog/2026-09-07-recommendation-recall.md)


## 2026-09-06

### Features

* show the book's cover in the recommendation email ([dfa3365](https://adl.github.com/adl-developer/kinkane-backend/commit/dfa33654cc604a56c3bee4feedad4519994b5fce)) — [details](changelog/2026-09-06-recommendation-email-cover.md)
* find a book by typing its ISBN into the search box ([5a60849](https://adl.github.com/adl-developer/kinkane-backend/commit/5a608495781f1b1149cc35332e3c2e680289b8c4)) — [details](changelog/2026-09-06-isbn-search.md)
* list follow requests the user has sent, not just ones they received ([0cafdcd](https://adl.github.com/adl-developer/kinkane-backend/commit/0cafdcd16d2866d5a0b73cf625022eb992d1a61d))


## 2026-09-04

### Features

* sort titles starting with numbers or symbols to the bottom of A-Z ([2800331](https://adl.github.com/adl-developer/kinkane-backend/commit/28003319638561ba768e67ce95ffe584b1952d41)) — [details](changelog/2026-09-04-active-customer-sign-in.md)
* show book formats in plain language and link sibling editions ([75445dd](https://adl.github.com/adl-developer/kinkane-backend/commit/75445dd210d90aeb1c1228cee4d8d8c6aafece6b)) — [details](changelog/2026-09-04-book-format-labels-and-editions.md)
* populate the main genre across the existing catalogue ([86b1510](https://adl.github.com/adl-developer/kinkane-backend/commit/86b1510361000f2bd96126f3d1bb22cc365740e6)) — [details](changelog/2026-09-04-main-genre.md)
* record the main genre for every book, as named by the publisher ([ea43421](https://adl.github.com/adl-developer/kinkane-backend/commit/ea434213ac2592d1f54c198037730f12c1bbab8a)) — [details](changelog/2026-09-04-book-format-labels-and-editions.md)
* let customers track an order with a short code and their email ([d012141](https://adl.github.com/adl-developer/kinkane-backend/commit/d012141dc563b785c3be6a356063f0972cb39f21)) — [details](changelog/2026-09-04-book-format-labels-and-editions.md)
* stop counting shop browsers as customers in the admin console ([1267818](https://adl.github.com/adl-developer/kinkane-backend/commit/12678186e661d4998c0d29524d85a46d4950284f)) — [details](changelog/2026-09-04-active-customer-sign-in.md)
* count a customer as active if they've been seen in the last year ([272991e](https://adl.github.com/adl-developer/kinkane-backend/commit/272991e840b180a017553a1096fda60d674a6488)) — [details](changelog/2026-09-04-active-customer-sign-in.md)

### Bug Fixes

* stop the activity timestamp writing on every token refresh ([a4ea73f](https://adl.github.com/adl-developer/kinkane-backend/commit/a4ea73fb5bf3776dd6279a5f2ff734a2234138a4)) — [details](changelog/2026-09-04-active-customer-sign-in.md)


## 2026-09-03

### Features

* sink placeholder titles to the bottom of a title-sorted book list ([89c27a1](https://adl.github.com/adl-developer/kinkane-backend/commit/89c27a1e18c5400b2bb1c8bee705b8870b8fbe62)) — [details](changelog/2026-09-03-title-sort-placeholders.md)
* log every API request and report errors to Sentry ([a655648](https://adl.github.com/adl-developer/kinkane-backend/commit/a65564879ac39ce3d88c2254616f9d89de62123d)) — [details](changelog/2026-09-03-request-logging-sentry.md)
* show customers real tracking details once their order ships ([091d825](https://adl.github.com/adl-developer/kinkane-backend/commit/091d825cb689d8fca48f3ea0fa6e2e160f4274ea))
* show postage margin in the admin console ([462832c](https://adl.github.com/adl-developer/kinkane-backend/commit/462832c0788e196b9ff605036a9fb225404f6010)) — [details](changelog/2026-09-03-hdd-dispatch-polling.md)

### Bug Fixes

* stop heavy baskets failing checkout with a server error ([3276e51](https://adl.github.com/adl-developer/kinkane-backend/commit/3276e5159f2e1d113af10f6acf58e2bc2db7e851)) — [details](changelog/2026-09-03-heavy-basket-checkout.md)
* surface the real reason when a checkout or payment can't proceed ([237e49d](https://adl.github.com/adl-developer/kinkane-backend/commit/237e49d82d8bc4d7eb65ef4dfd84ae05e99ccb6e)) — [details](changelog/2026-09-03-heavy-basket-checkout.md)
* never recommend a book the shop cannot sell ([094a1c9](https://adl.github.com/adl-developer/kinkane-backend/commit/094a1c9fac4e3ef249994acc4a2712adcb6ea2e0)) — [details](changelog/2026-09-03-heavy-basket-checkout.md)
* tighten the dispatch poll so a mid-run failure cannot lose a shipment ([68c29e2](https://adl.github.com/adl-developer/kinkane-backend/commit/68c29e2c874f142b6793b9ce496e80ce504c01e2)) — [details](changelog/2026-09-03-hdd-dispatch-polling.md)
* send buyers back to their cart after checkout and accept an empty status filter ([0fce732](https://adl.github.com/adl-developer/kinkane-backend/commit/0fce7324ed606b0a57261bbe1f640b5dce7d5239)) — [details](changelog/2026-09-03-heavy-basket-checkout.md)


## 2026-09-02

### Features

* report whether postage is paying for itself ([0b8ff53](https://adl.github.com/adl-developer/kinkane-backend/commit/0b8ff5394c0552f0813d6d36ab337ca49819e293)) — [details](changelog/2026-09-02-free-shipping-keeps-its-service.md)
* ship an order by the delivery the buyer paid for ([1dbf653](https://adl.github.com/adl-developer/kinkane-backend/commit/1dbf653251dbf81d3c8193ae84dc024cfc13b5d5)) — [details](changelog/2026-09-02-weight-banded-shipping-quotes.md)
* let buyers choose between tracked and untracked delivery ([1a3f7e3](https://adl.github.com/adl-developer/kinkane-backend/commit/1a3f7e3bf51757063fe618385c07e4be0422de87)) — [details](changelog/2026-09-02-delivery-options-at-checkout.md)
* price postage from the parcel's real weight ([0326fe9](https://adl.github.com/adl-developer/kinkane-backend/commit/0326fe922b2c4c6e666810497659504ae981b3e4)) — [details](changelog/2026-09-02-free-shipping-keeps-its-service.md)
* work out what a basket actually weighs ([66cb1e7](https://adl.github.com/adl-developer/kinkane-backend/commit/66cb1e7e530d8a4270cb5b6dcb529509bcc6133b)) — [details](changelog/2026-09-02-referral-analytics-campaign-weeks.md)
* hold Gardners' real shipping costs as data ([84b2ff1](https://adl.github.com/adl-developer/kinkane-backend/commit/84b2ff1510ddf9f374405eaa954d189e2b620579)) — [details](changelog/2026-09-02-shipping-below-cost-stopgap.md)
* count the referral charts' weeks from the start of the competition ([0abeda0](https://adl.github.com/adl-developer/kinkane-backend/commit/0abeda0bd2664a3509fae76d247cf4fe4a97a630)) — [details](changelog/2026-09-02-referral-analytics-campaign-weeks.md)

### Bug Fixes

* keep the chosen delivery service on a free-shipping order ([a9c1ac0](https://adl.github.com/adl-developer/kinkane-backend/commit/a9c1ac0544b91a68533f613ce112104f4e888056)) — [details](changelog/2026-09-02-free-shipping-keeps-its-service.md)
* stop charging less for overseas postage than it costs us ([c87c49d](https://adl.github.com/adl-developer/kinkane-backend/commit/c87c49db0b56bfe398ae0c65d8d2ca91e00a896c)) — [details](changelog/2026-09-02-shipping-below-cost-stopgap.md)
* fall back to trending on an empty bestseller chart, and honour shoppable ([346224c](https://adl.github.com/adl-developer/kinkane-backend/commit/346224cd041859a7a77d2550c247db821c3f9dd5)) — [details](changelog/2026-09-02-delivery-options-at-checkout.md)


## 2026-09-01

### Features

* shoppable=true now orders the catalogue by sellability instead of filtering it ([27fecf7](https://adl.github.com/adl-developer/kinkane-backend/commit/27fecf7b4dcf198ed2e391baf3df925e9b27fa54)) — [details](changelog/2026-09-01-shoppable-ranks.md)

### Bug Fixes

* send the signup verification code first and let the welcome email trail it ([98011b2](https://adl.github.com/adl-developer/kinkane-backend/commit/98011b20b738a55ede1072e5f03af786f0a21fa4)) — [details](changelog/2026-09-01-signup-email-order.md)


## 2026-08-31

### Features

* referral points now count only once a referred reader verifies their email ([051c8fb](https://adl.github.com/adl-developer/kinkane-backend/commit/051c8fb41525924e33b120e12e614c181cfa7f0e)) — [details](changelog/2026-08-31-referral-journey-map.md)
* send the signup verification code a couple of minutes after the welcome email ([97a6d86](https://adl.github.com/adl-developer/kinkane-backend/commit/97a6d86aa205840a7d86e5ad22c893beff8c8061)) — [details](changelog/2026-08-31-referral-journey-map.md)

### Bug Fixes

* count campaign link taps per link, and withhold city pins that could identify a reader ([3832464](https://adl.github.com/adl-developer/kinkane-backend/commit/383246491f21ea2f53712f31d442733a0f1a7813)) — [details](changelog/2026-08-31-referral-journey-map.md)
* measure the campaign conversion rate against link taps, and count reach across the whole network ([c8c646f](https://adl.github.com/adl-developer/kinkane-backend/commit/c8c646f6fe1e454257b2ae8700d88d4bcfa77698)) — [details](changelog/2026-08-31-referral-journey-map.md)
* keep the campaign map and charts honest, and cheap to serve ([1ced39a](https://adl.github.com/adl-developer/kinkane-backend/commit/1ced39a6be28b1b642759ad866dcc52f8dbd6cf1)) — [details](changelog/2026-08-31-referral-journey-map.md)
* stop referral points going missing when a reader signs in with Google instead of verifying ([7ead476](https://adl.github.com/adl-developer/kinkane-backend/commit/7ead47668042a5be64d0bf64fcc1fbbfc0a56b93)) — [details](changelog/2026-08-31-referral-journey-map.md)


## 2026-08-28

### Bug Fixes

* allow a rating of 0 on community posts ([ea0fd5c](https://adl.github.com/adl-developer/kinkane-backend/commit/ea0fd5c24affa83674f52fa5877f9e3553da623f))


## 2026-08-27

### Features

* move the title/author search choice to v2 and restore v1 ([e4fc482](https://adl.github.com/adl-developer/kinkane-backend/commit/e4fc482ed8a4af7882238a793f6b0728bc937b53)) — [details](changelog/2026-08-27-books-v2-search-type.md)
* recommendations now speak to the reader by name ([c17a78c](https://adl.github.com/adl-developer/kinkane-backend/commit/c17a78c5ac1b338ed10f10d79143e65c1cd892bb)) — [details](changelog/2026-08-27-recommendation-reader-name.md)

### Bug Fixes

* recommendations now speak to the reader, not about them ([b4a7d15](https://adl.github.com/adl-developer/kinkane-backend/commit/b4a7d15586d19578f4f7be4e070b5a51f43da066)) — [details](changelog/2026-08-27-recommendation-reader-name.md)
* keep template text and "Unknown" authors off recommendation cards ([8a14feb](https://adl.github.com/adl-developer/kinkane-backend/commit/8a14feb555497ead2bdc4b6ad1283efcc0ab2b12)) — [details](changelog/2026-08-27-recommendation-author-exclusions.md)
* stop recommending books with no author, and books the reader already told us about ([6133e45](https://adl.github.com/adl-developer/kinkane-backend/commit/6133e45d03220e8b390ad50c889fca68cd615f53)) — [details](changelog/2026-08-27-recommendation-author-exclusions.md)


## 2026-08-25

### Features

* choose whether a book search matches titles or authors ([fb91bb0](https://adl.github.com/adl-developer/kinkane-backend/commit/fb91bb0fd2ace357eb369e6e5ee92c6bb6e0813b)) — [details](changelog/2026-08-25-search-exact-band.md)
* answer a search from exact matches before falling back to fuzzy ones ([210c767](https://adl.github.com/adl-developer/kinkane-backend/commit/210c767af04db172135904c415ce500a09e96c9e)) — [details](changelog/2026-08-25-search-exact-band.md)
* find a book by the name of its editor, translator or illustrator ([f449fac](https://adl.github.com/adl-developer/kinkane-backend/commit/f449fac838b895378e0f0684d6769f251e09daf7)) — [details](changelog/2026-08-25-search-exact-band.md)
* let name search reach books credited to an editor or translator ([24824ed](https://adl.github.com/adl-developer/kinkane-backend/commit/24824ed50dfd4e7d4bf126788e13d38e85427b86)) — [details](changelog/2026-08-25-author-search-tier.md)

### Bug Fixes

* stop a search repeating books you have already scrolled past ([ea76c9e](https://adl.github.com/adl-developer/kinkane-backend/commit/ea76c9e4a4c9985d431da02c3056affb756e36b7)) — [details](changelog/2026-08-25-search-exact-band.md)
* put the closest name match first when a search is misspelled ([661f818](https://adl.github.com/adl-developer/kinkane-backend/commit/661f8187bec5d51a9223939b85ea3afc0b9cff69)) — [details](changelog/2026-08-25-search-exact-band.md)
* find an author whose name was filed with an extra space ([47d35c4](https://adl.github.com/adl-developer/kinkane-backend/commit/47d35c4003f80a5b8d4a08936cc169dbf13e090d)) — [details](changelog/2026-08-25-author-search-tier.md)
* stop an author search losing the author's own books to the fuzzy tier ([63820e4](https://adl.github.com/adl-developer/kinkane-backend/commit/63820e46d7f545ef3cfad611b111995c6121d32d)) — [details](changelog/2026-08-25-author-search-tier.md)


## 2026-08-24

### Features

* create the first admin from the environment, and let admins change their password ([cc59935](https://adl.github.com/adl-developer/kinkane-backend/commit/cc59935318224fe1461ec828e88e5d2bae25d5a3)) — [details](changelog/2026-08-24-admin-console.md)
* seed admin accounts from a file, and document every setting ([6e5a273](https://adl.github.com/adl-developer/kinkane-backend/commit/6e5a2738be47bd27ad6cd992294ef08dae8dab4a)) — [details](changelog/2026-08-24-order-confirmation-email.md)
* email a confirmation when an order is paid for ([7b17245](https://adl.github.com/adl-developer/kinkane-backend/commit/7b17245d74c1513e05e6faf76ace5ae92d0116ee)) — [details](changelog/2026-08-24-order-confirmation-email.md)
* show prices on the discovery carousels ([e717e01](https://adl.github.com/adl-developer/kinkane-backend/commit/e717e01ed000f7c81e1031ef1ae47a3b038b8e48)) — [details](changelog/2026-08-24-admin-console.md)
* add the staffed admin console back end ([027708a](https://adl.github.com/adl-developer/kinkane-backend/commit/027708a4bbc662c8678f8361025933d37157a5f5)) — [details](changelog/2026-08-24-admin-console.md)
* make the Contact Us form actually reach someone ([f040abd](https://adl.github.com/adl-developer/kinkane-backend/commit/f040abdd1a9ddc17f15fb2c7d4c7a734659bd1b9)) — [details](changelog/2026-08-24-contact-form.md)
* give first-time buyers their 15% off automatically at checkout ([2eaea3f](https://adl.github.com/adl-developer/kinkane-backend/commit/2eaea3f17cfa533366a0f12f71b7f42fbe2e6bb6)) — [details](changelog/2026-08-24-checkout-phone-number.md)
* let shoppers filter the shop by ISBN, price and publication year ([8efbeae](https://adl.github.com/adl-developer/kinkane-backend/commit/8efbeaea01710f9ac6b1d9b1223c8e8042a1eaf7)) — [details](changelog/2026-08-24-shop-filters.md)
* collect a delivery phone number at checkout and pass it to the courier ([272eaa4](https://adl.github.com/adl-developer/kinkane-backend/commit/272eaa45993085fde7616eb690bf5a2d3a5260cf)) — [details](changelog/2026-08-24-checkout-phone-number.md)

### Bug Fixes

* stop concurrent requests charging, shipping and discounting twice ([f79e616](https://adl.github.com/adl-developer/kinkane-backend/commit/f79e616c2924f7eaf7e1d14361efcd13c6966d13)) — [details](changelog/2026-08-24-first-order-discount.md)
* give shop listings the price they are filtered by ([4ac7a5c](https://adl.github.com/adl-developer/kinkane-backend/commit/4ac7a5c8a2cc5c40c06bf0834e710df09623c896)) — [details](changelog/2026-08-24-feed-prices.md)
* close three gaps found reviewing the admin console ([6ad62b5](https://adl.github.com/adl-developer/kinkane-backend/commit/6ad62b5aa6b3c6c79c39f699f0896bf7c41fc740)) — [details](changelog/2026-08-24-admin-console.md)
* separate unpaid checkouts from orders that actually need attention ([e22e0dc](https://adl.github.com/adl-developer/kinkane-backend/commit/e22e0dcf6632633bed8b85ae176543a593a94054)) — [details](changelog/2026-08-24-checkout-phone-number.md)
* stop the dashboard listing abandoned checkouts as recent orders ([d2608ef](https://adl.github.com/adl-developer/kinkane-backend/commit/d2608efdca770e6da54e38724c07d650ad18183d)) — [details](changelog/2026-08-24-checkout-phone-number.md)


## 2026-08-20

### Features

* make the Filters panel show what is actually there, and suggest books for the whole basket ([5158ca7](https://adl.github.com/adl-developer/kinkane-backend/commit/5158ca777f1e966cf9fa8cfeace7f7e3e43b48ef)) — [details](changelog/2026-08-20-client-held-guest-basket.md)
* add a shopping wishlist and give every author their own page ([42507c4](https://adl.github.com/adl-developer/kinkane-backend/commit/42507c4cdbccf4e6093dc33e2d76b3ea07183203)) — [details](changelog/2026-08-20-client-held-guest-basket.md)
* let people buy without an account, and give every order a trackable reference ([e7e97b6](https://adl.github.com/adl-developer/kinkane-backend/commit/e7e97b6a9f1052700645bf349238d7242bcefb34)) — [details](changelog/2026-08-20-client-held-guest-basket.md)
* hide books the shop cannot sell, and stop withdrawn titles appearing in search ([27097a3](https://adl.github.com/adl-developer/kinkane-backend/commit/27097a3ff7f2a20f3baabf04c49273369e53ff05)) — [details](changelog/2026-08-20-client-held-guest-basket.md)

### Bug Fixes

* stop discovery feeds offering books the shop cannot sell ([26ca985](https://adl.github.com/adl-developer/kinkane-backend/commit/26ca9850afe604586f599e6c39926f428464e51d)) — [details](changelog/2026-08-20-client-held-guest-basket.md)
* let customers actually buy the titles Gardners supplies to order ([bb45a13](https://adl.github.com/adl-developer/kinkane-backend/commit/bb45a136be83b4b9ae51fe2a1bb3b6aa37896456)) — [details](changelog/2026-08-20-client-held-guest-basket.md)
* stop hiding a third of the catalogue that Gardners can actually supply ([05f458d](https://adl.github.com/adl-developer/kinkane-backend/commit/05f458da1f1202a707a8d66f23080098cb06bfd3)) — [details](changelog/2026-08-20-client-held-guest-basket.md)
* get the wholesaler feed importing again, and stop asking people to sign in for recommendations ([611924e](https://adl.github.com/adl-developer/kinkane-backend/commit/611924e973647ea45336d74e779b15735ad58122)) — [details](changelog/2026-08-20-client-held-guest-basket.md)


## 2026-08-14

### Features

* document every endpoint in a private, browsable API reference ([aa7a9ab](https://adl.github.com/adl-developer/kinkane-backend/commit/aa7a9abdd691ba2202e44d4901706623d72f4a92)) — [details](changelog/2026-08-14-swagger-api-docs.md)


## 2026-08-13

### Features

* let social-login accounts change their plan with a fresh sign-in ([1e69091](https://adl.github.com/adl-developer/kinkane-backend/commit/1e69091a33e4a6a64ae5eb9021b679b0e7e3f1a4)) — [details](changelog/2026-08-13-pending-plan-clears-after-effect.md)

### Bug Fixes

* stop a book appearing on two pages when browsing with dedupe on ([58a9c2c](https://adl.github.com/adl-developer/kinkane-backend/commit/58a9c2c742ff6a4b2071c071af7ddd9252b1df03)) — [details](changelog/2026-08-13-atomic-state-audit-writes.md)
* log a loud warning when a plan change races the webhook that mirrors it ([2bdcf62](https://adl.github.com/adl-developer/kinkane-backend/commit/2bdcf629b7db0a472a29f50a3547c8e497f4d038)) — [details](changelog/2026-08-13-atomic-state-audit-writes.md)
* keep founding members on their founding price for every renewal ([445e499](https://adl.github.com/adl-developer/kinkane-backend/commit/445e499c6c1745aac2b6a18742a0c187b53e2cf7)) — [details](changelog/2026-08-13-cancel-reason-every-path.md)
* ask for a cancellation reason on every path that cancels ([f1f8520](https://adl.github.com/adl-developer/kinkane-backend/commit/f1f85206a0e24b674209aa06742104919a1da93f)) — [details](changelog/2026-08-13-cancel-reason-every-path.md)
* stop the account screen showing a plan change that has already happened ([d75a761](https://adl.github.com/adl-developer/kinkane-backend/commit/d75a76118dd83d4e72f4db2fc552a6910ab07343)) — [details](changelog/2026-08-13-atomic-state-audit-writes.md)
* keep a cart's timestamp in step with its line changes ([f623b4b](https://adl.github.com/adl-developer/kinkane-backend/commit/f623b4b8865a2bf214492beac055e303f5805747)) — [details](changelog/2026-08-13-atomic-state-audit-writes.md)
* keep the order and its payment record in step with each other ([3e739ad](https://adl.github.com/adl-developer/kinkane-backend/commit/3e739adcb15e4f7d1c99babce2cf529aed09ce5f)) — [details](changelog/2026-08-13-founding-lifetime-pricing.md)
* keep every subscription state change and its audit row in one transaction ([9310c44](https://adl.github.com/adl-developer/kinkane-backend/commit/9310c44622cd4b26c59bdb942b13c65a6ab8a249)) — [details](changelog/2026-08-13-atomic-state-audit-writes.md)
* finish paid orders even when the webhook has to be retried ([1af0560](https://adl.github.com/adl-developer/kinkane-backend/commit/1af0560d7e312f35150b67f5332b604180fb1442)) — [details](changelog/2026-08-13-order-payment-atomic.md)
* recover from a webhook handler crash on Stripe's next retry ([36ea9ef](https://adl.github.com/adl-developer/kinkane-backend/commit/36ea9ef44c069795160d2da0453405829f27ca03)) — [details](changelog/2026-08-13-atomic-state-audit-writes.md)


## 2026-08-11

### Features

* let subscribers switch plans and give a reason when cancelling, in-app ([d30209b](https://adl.github.com/adl-developer/kinkane-backend/commit/d30209ba9f6afa1811c9bf227c336248e0128410)) — [details](changelog/2026-08-11-subscription-change-plan-cancel-reason.md)
* pick the best edition of a book, and make deduping optional on browse/search ([ef53afb](https://adl.github.com/adl-developer/kinkane-backend/commit/ef53afbb4d3f4f9a376072426c3635187775575a)) — [details](changelog/2026-08-11-subscription-change-plan-cancel-reason.md)
* throttle how fast the payment confirmation screen can be polled ([4f84009](https://adl.github.com/adl-developer/kinkane-backend/commit/4f84009c853da2d72e8df8953207e2152d4451d7)) — [details](changelog/2026-08-11-payment-confirm-throttle.md)
* let readers buy books and manage payments without leaving the app ([8c3107a](https://adl.github.com/adl-developer/kinkane-backend/commit/8c3107aac48fb1057373202bdf30f73850fe02d8)) — [details](changelog/2026-08-11-dedupe-priority-and-opt-in.md)
* count referral link taps that open the app directly ([9f46d86](https://adl.github.com/adl-developer/kinkane-backend/commit/9f46d86797fe45667bdc9dc2ee62240807d07f4b)) — [details](changelog/2026-08-11-referral-app-clicks.md)
* count referral clicks as people rather than raw hits ([8a41e91](https://adl.github.com/adl-developer/kinkane-backend/commit/8a41e911e15941dc082a2b8891299621707a764a)) — [details](changelog/2026-08-11-referral-app-clicks.md)

### Bug Fixes

* bound the loop that generates referral codes and payment references ([1cdaf10](https://adl.github.com/adl-developer/kinkane-backend/commit/1cdaf10cea896608eb90f1afcbb5d94168f606ce)) — [details](changelog/2026-08-11-dedupe-priority-and-opt-in.md)
* stop user-keyed rate limiters erroring when a request has no account ([0fa159d](https://adl.github.com/adl-developer/kinkane-backend/commit/0fa159dcc03081e9c11d9c88108733d259f8752e)) — [details](changelog/2026-08-11-subscription-change-plan-cancel-reason.md)
* stop book checkout failing when the return URL has no query string ([b98f28e](https://adl.github.com/adl-developer/kinkane-backend/commit/b98f28e6808a8d7c0118aaba1adb677a0b3a0758)) — [details](changelog/2026-08-11-checkout-redirect-url.md)
* stop charging people who delete their account ([43827d8](https://adl.github.com/adl-developer/kinkane-backend/commit/43827d801a511ff821a99c88e6bff4d43998b871)) — [details](changelog/2026-08-11-stop-billing-deleted-accounts.md)
* let Founding Members cancel their subscription ([3f4a003](https://adl.github.com/adl-developer/kinkane-backend/commit/3f4a003a6ab8b96ecb016bc7b209d5f04e2736ec)) — [details](changelog/2026-08-11-founding-member-cancellation.md)
* show the real reason a subscription checkout was refused ([ea8e133](https://adl.github.com/adl-developer/kinkane-backend/commit/ea8e133729ca26ba386e9131d669da97456caac8)) — [details](changelog/2026-08-11-subscription-change-plan-cancel-reason.md)
* return referral point totals with camelCase keys ([f2350e3](https://adl.github.com/adl-developer/kinkane-backend/commit/f2350e34846e485c6192cb5a799c28024d8b7ff5)) — [details](changelog/2026-08-11-referral-camelcase-keys.md)


## 2026-08-10

### Features

* reward second-degree referrals, and make going around the world harder ([593fcfb](https://adl.github.com/adl-developer/kinkane-backend/commit/593fcfb07d1b1c712546b6d39840ae03f13e445d)) — [details](changelog/2026-08-10-referral-competition.md)
* use the Around the World invite wording, and switch it off when the campaign ends ([281e33b](https://adl.github.com/adl-developer/kinkane-backend/commit/281e33bef1cba09c5413ff8bd6fb625187c2d2b4)) — [details](changelog/2026-08-10-referral-competition.md)
* invite a friend and compete to send Kinkané around the world ([50131fd](https://adl.github.com/adl-developer/kinkane-backend/commit/50131fd8e225114ba6c109751fd34227313ee296)) — [details](changelog/2026-08-10-ecommerce-cart-checkout.md)

### Bug Fixes

* point every link at kinkane.app instead of kinkane.com ([88a44ff](https://adl.github.com/adl-developer/kinkane-backend/commit/88a44ffd042c9dd05c284b2738fd0ed083521336)) — [details](changelog/2026-08-10-ecommerce-cart-checkout.md)


## 2026-08-09

### Features

* find books by typing the author's name ([e028e82](https://adl.github.com/adl-developer/kinkane-backend/commit/e028e829714851845f4b1a5e64f19478a03129d1)) — [details](changelog/2026-08-09-author-search.md)


## 2026-08-07

### Features

* show the plan and renewal date on a user's profile ([e1a90d2](https://adl.github.com/adl-developer/kinkane-backend/commit/e1a90d2ff60eb8dee6517f5c975b22a9f5e7088a)) — [details](changelog/2026-08-07-remove-upgrade-endpoint.md)


## 2026-08-05

### Features

* send all email through Resend instead of SendGrid ([0722373](https://adl.github.com/adl-developer/kinkane-backend/commit/0722373d0073c412f9807d7af288c9c7acd0aa3a)) — [details](changelog/2026-08-05-resend-email-provider.md)
* make Unsubscribe stop marketing email only, not follow requests ([6c012cb](https://adl.github.com/adl-developer/kinkane-backend/commit/6c012cb310602f4d0ef4da8a3321ac5fe3ff3ef8)) — [details](changelog/2026-08-05-resend-email-provider.md)


## 2026-08-02

### Features

* let signed-in readers save their picks after retaking the quiz ([8104a39](https://adl.github.com/adl-developer/kinkane-backend/commit/8104a3967e18d271c24c24bc1c3d6c5856babd30)) — [details](changelog/2026-08-02-quiz-retake-selections.md)
* accept Firebase credentials as one base64 variable ([64275b2](https://adl.github.com/adl-developer/kinkane-backend/commit/64275b228dfc995bca9d8aee2f14600250b461d0)) — [details](changelog/2026-08-02-firebase-service-account-base64.md)
* let readers subscribe to Kinkané Plus ([511cbb2](https://adl.github.com/adl-developer/kinkane-backend/commit/511cbb24ef168732bdce3e59c4bd8fba6551dcbf))
* remember every subscription state a reader passes through ([f168dae](https://adl.github.com/adl-developer/kinkane-backend/commit/f168dae46b04667e1013829dad0e9c1fdf4f131b)) — [details](changelog/2026-08-02-firebase-service-account-base64.md)


## 2026-07-31

### Features

* stop recommending books a reader has already read or rejected ([05a81ae](https://adl.github.com/adl-developer/kinkane-backend/commit/05a81ae133f20802c7bfd6bac4a8c66d5d2e8af0)) — [details](changelog/2026-07-31-disliked-books.md)


## 2026-07-30

### Features

* base trending on what readers actually view, like and read ([b5e60a4](https://adl.github.com/adl-developer/kinkane-backend/commit/b5e60a41798e3c1f7edac05565fefc7b50f4264a)) — [details](changelog/2026-07-30-trending-real-signals.md)


## 2026-07-29

### Features

* accept whatever "things to avoid" options the onboarding screen offers ([f7cbb8f](https://adl.github.com/adl-developer/kinkane-backend/commit/f7cbb8f1cb8c31431180873f1ed54926a8ca842b)) — [details](changelog/2026-07-29-preference-history.md)
* keep a permanent record of how a reader's preferences change over time ([322be4c](https://adl.github.com/adl-developer/kinkane-backend/commit/322be4cdc744d951964bb913b6e45d0652cd31f5)) — [details](changelog/2026-07-29-preference-history.md)


## 2026-07-28

### Bug Fixes

* stop book search timing out on ordinary title searches ([a510985](https://adl.github.com/adl-developer/kinkane-backend/commit/a510985d10eef1a0fa9a66dff844ae764bcc3f37))


## 2026-07-27

### Features

* require sign-in to view "You May Also Like" recommendations ([ddfcd89](https://adl.github.com/adl-developer/kinkane-backend/commit/ddfcd8986b7deecb884a52edbc76bbf9ac825a29)) — [details](changelog/2026-07-27-books-search-count-cap.md)


## 2026-07-26

### Features

* apply Figma-accurate styling to all 16 email templates ([4dc5d8d](https://adl.github.com/adl-developer/kinkane-backend/commit/4dc5d8d919aa382e7f209e064a0043228bc8c410)) — [details](changelog/2026-07-26-trending-fallback-missing-index.md)
* add backfill pass to recommendations so niche readers always get a full list ([8a41bf0](https://adl.github.com/adl-developer/kinkane-backend/commit/8a41bf085086f370b332702dd12f1124235e07e9)) — [details](changelog/2026-07-26-books-list-search-latency.md)
* branded email layout, real logo, and one-click unsubscribe ([c34c01b](https://adl.github.com/adl-developer/kinkane-backend/commit/c34c01b3fdcfbd09c1dd6d93ab7278b0e97162e0))

### Bug Fixes

* stop trending's fallback from scanning every book ([6d6b49a](https://adl.github.com/adl-developer/kinkane-backend/commit/6d6b49ae6efaf480a90f744691dce82781a77ea7)) — [details](changelog/2026-07-26-books-list-search-latency.md)


## 2026-07-25

### Features

* let people sign up without finishing onboarding first ([d0f6fa0](https://adl.github.com/adl-developer/kinkane-backend/commit/d0f6fa065d621e052e4f1670ec0ba275987063a1)) — [details](changelog/2026-07-25-optional-guest-session-signup.md)

### Bug Fixes

* stop deploys failing when the index build needs more memory ([be01bd6](https://adl.github.com/adl-developer/kinkane-backend/commit/be01bd64307cb72525b62a2bbb084d33cc356fc0)) — [details](changelog/2026-07-25-parallel-index-build-shared-memory.md)
* speed up the vector search index build during deploys ([ab1768a](https://adl.github.com/adl-developer/kinkane-backend/commit/ab1768a38f6866ff1fae3f0f308790301b42450b)) — [details](changelog/2026-07-25-parallel-index-build-shared-memory.md)
* speed up the vector search index build during deploys ([fe14cba](https://adl.github.com/adl-developer/kinkane-backend/commit/fe14cba68d5ed54fd4c0588736b14a656085d6c4)) — [details](changelog/2026-07-25-parallel-index-build-shared-memory.md)
* make book and author search actually use their trigram index ([4a14d7b](https://adl.github.com/adl-developer/kinkane-backend/commit/4a14d7ba0a3a0119eb6bf118a3e6ac000eb4eb02)) — [details](changelog/2026-07-25-books-list-count-caching.md)
* stop book browsing and recommendations from loading slowly ([818e55f](https://adl.github.com/adl-developer/kinkane-backend/commit/818e55f2a45d333dbe53fd86227bee1214de27be)) — [details](changelog/2026-07-25-books-recommendations-performance.md)


## 2026-07-24

### Features

* add Gardners dropship order submission and ack polling ([ca7a130](https://adl.github.com/adl-developer/kinkane-backend/commit/ca7a130641bfa70ae134ea1f8927b3f2a6b13add)) — [details](changelog/2026-07-24-gardners-dropship-ordering.md)

### Bug Fixes

* stop reader-type quiz from defaulting to "The Seeker" on mixed picks ([bac167b](https://adl.github.com/adl-developer/kinkane-backend/commit/bac167b9e0f6461c21546fdeb9470a0188aca6d4)) — [details](changelog/2026-07-24-reader-type-prompt-tuning.md)
* stop non-fiction books from crowding out fiction recommendations ([2985a2c](https://adl.github.com/adl-developer/kinkane-backend/commit/2985a2c223ff987a78fc8504d5953c61efc66b9b)) — [details](changelog/2026-07-24-fiction-format-filter.md)


## 2026-07-23

### Features

* record trial history and persist trial expiry instead of computing it on the fly ([a9cbab8](https://adl.github.com/adl-developer/kinkane-backend/commit/a9cbab8c0e21a157412271e96f3ac79458ba358d)) — [details](changelog/2026-07-23-subscription-trial-audit-trail.md)
* add an in-app notifications feed ([d9f1d66](https://adl.github.com/adl-developer/kinkane-backend/commit/d9f1d66defbae7b6da2e6eed1eaacc9e33fc331a)) — [details](changelog/2026-07-23-notifications-feed.md)
* stop search suggestions from showing the same book twice ([10cfe28](https://adl.github.com/adl-developer/kinkane-backend/commit/10cfe2821aa954d890df5930c7544994f19f08fd)) — [details](changelog/2026-07-23-dedupe-search-results.md)
* allow partial feelings/genres in recommendation requests and avoid repeat picks ([25458b4](https://adl.github.com/adl-developer/kinkane-backend/commit/25458b44f67e62ed0782fa4181838597dadfbdf8))
* add profile details and trial status to the account info endpoint ([5459c80](https://adl.github.com/adl-developer/kinkane-backend/commit/5459c8080297ba74baaceabb454c74af190c5a13)) — [details](changelog/2026-07-23-stop-like-comment-emails.md)

### Bug Fixes

* stop emailing users when someone likes or comments on their post ([3047387](https://adl.github.com/adl-developer/kinkane-backend/commit/30473872844f77b60f7cdd6265f5830ae22cbf9b)) — [details](changelog/2026-07-23-stop-like-comment-emails.md)
* nest plan status fields back under subscription in account info response ([3c712f4](https://adl.github.com/adl-developer/kinkane-backend/commit/3c712f49c6719cead996559a5ea9875d0cfeb7a3)) — [details](changelog/2026-07-23-subscription-trial-audit-trail.md)


## 2026-07-21

### Features

* verify email with a 6-digit code instead of a link ([71e5392](https://adl.github.com/adl-developer/kinkane-backend/commit/71e539286452b24467a74edfc73f10e44a8bf2a8)) — [details](changelog/2026-07-21-email-verification-otp.md)
* make new users' shelves public by default ([00b355f](https://adl.github.com/adl-developer/kinkane-backend/commit/00b355ff190507157c7a42a16114c2e5afbc44d0)) — [details](changelog/2026-07-21-shelf-visibility-default-public.md)


## 2026-07-18

### Bug Fixes

* run db:migrate against a database missing required extensions ([1a99ecf](https://adl.github.com/adl-developer/kinkane-backend/commit/1a99ecff9af97f5d82b36031147b7dd3835961ba))
* detect SSL requirement from the connection string, not NODE_ENV ([62148fe](https://adl.github.com/adl-developer/kinkane-backend/commit/62148fe10aeaeab305d2a1f1226190345fe17370))


## 2026-07-16

### Features

* add is_removed/removed_at columns so withdrawn books aren't deleted ([7b1229b](https://adl.github.com/adl-developer/kinkane-backend/commit/7b1229bc1d15423f72ace269f22c4433e4645461)) — [details](changelog/2026-07-16-books-soft-delete.md)


## 2026-07-15

### Features

* make Google Books cover fallback a true last resort ([5c829d4](https://adl.github.com/adl-developer/kinkane-backend/commit/5c829d44e2efbfcdd3ab593b2e68dceffaf6930f)) — [details](changelog/2026-07-15-gardners-cover-checked-column.md)


## 2026-07-14

### Features

* add database tables for the Gardners wholesaler feed pipeline ([f42cc51](https://adl.github.com/adl-developer/kinkane-backend/commit/f42cc51aeeb13e728911e3e7a2da0409f9869b7f)) — [details](changelog/2026-07-14-gardners-feed-tables.md)

### Bug Fixes

* stop showing duplicate book titles in recommendations and feeds ([9ffec59](https://adl.github.com/adl-developer/kinkane-backend/commit/9ffec595a48753e665bb0ac8860974203112d1c0)) — [details](changelog/2026-07-14-dedupe-book-titles.md)


## 2026-07-13

### Features

* let users report other users ([b12544f](https://adl.github.com/adl-developer/kinkane-backend/commit/b12544f93a793142a3c63cd0bd7537e1ac560419)) — [details](changelog/2026-07-13-report-user.md)


## 2026-07-10

### Features

* send push notifications for likes, comments, follows, and recommendations ([f92a75f](https://adl.github.com/adl-developer/kinkane-backend/commit/f92a75f30ac8c5a7088e67729ca8ca89ae6904ab))

### Bug Fixes

* prevent duplicate recommendation emails and reduce unnecessary database queries on likes and comments ([ebabf60](https://adl.github.com/adl-developer/kinkane-backend/commit/ebabf60090f40fc9e5a78794b6df0be4c267fa70))


## 2026-07-09

### Features

* show a reader's shelf status on the book detail page ([62d0f7a](https://adl.github.com/adl-developer/kinkane-backend/commit/62d0f7a7789bd7743b4d4af4de0ee22a23ed0f68))
* let users fetch their saved reading preferences ([2891f4a](https://adl.github.com/adl-developer/kinkane-backend/commit/2891f4ae1c88b330c3f68e2a5b3971d89565f66d))


## 2026-07-07

### Bug Fixes

* let users unfollow someone even after the request was accepted ([983618a](https://adl.github.com/adl-developer/kinkane-backend/commit/983618a64b37361762c4b181804485c7cd75165f))
* stop the recommendation fallback from failing on a retired Gemini model ([d875c53](https://adl.github.com/adl-developer/kinkane-backend/commit/d875c5301d402384976550d0c61088144226f6f9))


## 2026-07-01

### Features

* let users manage notification preferences and receive personalised book recommendations by email ([2942995](https://adl.github.com/adl-developer/kinkane-backend/commit/29429951e86a981514c2e37e5a65af04f0080d5f))


## 2026-06-30

### Features

* let users like books independently of their reading status ([e9a1b02](https://adl.github.com/adl-developer/kinkane-backend/commit/e9a1b0205c801e2616a8068f4c6cf43974d6db9c))

### Bug Fixes

* stop preference refresh from hanging when Gemini is slow ([03f3b4d](https://adl.github.com/adl-developer/kinkane-backend/commit/03f3b4d5468e0e7f56db884f765146a152a8cb8e))
* make AI-generated explanations and reader-type results consistent ([0c3d299](https://adl.github.com/adl-developer/kinkane-backend/commit/0c3d299982c0fb2a9ced5e4b51bb7aa2f2f6c6bc))


## 2026-06-22

### Features

* add subscription upgrade stub endpoint ([dcbe75f](https://adl.github.com/adl-developer/kinkane-backend/commit/dcbe75f2e9357b4c5e5d8c2f1730c17b8c135126))
* add follower/following list endpoints with pagination ([74e4208](https://adl.github.com/adl-developer/kinkane-backend/commit/74e4208a60494fc02259ce4e6e9b51fdbdee1848))
* add email verification flow ([7283bfe](https://adl.github.com/adl-developer/kinkane-backend/commit/7283bfef99784afdaa7d523265ae4f534f37cb70))
* add explore discovery feed and recommendation refresh ([3923c8b](https://adl.github.com/adl-developer/kinkane-backend/commit/3923c8b26c271834696a4e99e103825c4f57e215))


## 2026-06-16

### Features

* filter recommendations by similarity threshold before ranking ([fce929f](https://adl.github.com/adl-developer/kinkane-backend/commit/fce929fdded645e0920a3ee60d6abd1dfa79a28f))
* infer and persist reader type during onboarding ([b9faf67](https://adl.github.com/adl-developer/kinkane-backend/commit/b9faf676b47ded9c12e98ecd8de2cb87d05a955d))


## 2026-06-02

### Features

* add date-added sort options to user books list ([d856160](https://adl.github.com/adl-developer/kinkane-backend/commit/d856160d9b99dfa3ce3dd923216f7dc01fe37612))
* add update profile endpoint and expand get settings response ([5a4ee6d](https://adl.github.com/adl-developer/kinkane-backend/commit/5a4ee6d8f376345ac1d38f7e46ed461bb0ca81e2))


## 2026-06-01

### Features

* user profile, account management, and settings endpoints ([b781bb4](https://adl.github.com/adl-developer/kinkane-backend/commit/b781bb4b18801a8dd09721a2b706f0a986829738))
* add author filter to books list endpoint ([f66f1c6](https://adl.github.com/adl-developer/kinkane-backend/commit/f66f1c6ca7edb67b7fd0b420bc51ab1c7df7f9f5))


## 2026-05-29

### Features

* user books reading list with notes, status filtering, and sort ([9c6173c](https://adl.github.com/adl-developer/kinkane-backend/commit/9c6173c130b09b41b36675a28c48184e25c49962))


## 2026-05-27

### Features

* transactional email system with SendGrid, BullMQ queue, and password reset ([06d31ff](https://adl.github.com/adl-developer/kinkane-backend/commit/06d31ffcb804d72f6629e57989973913fda0c9f3))

