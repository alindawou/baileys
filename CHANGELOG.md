# Changelog

## [1.3.5](https://github.com/alindawou/baileys/compare/v1.3.4...v1.3.5) (2026-12-29)


### Fixed

* **media:** keep the mimetype when the thumbnail can't be made ([73b01af](https://github.com/alindawou/baileys/commit/73b01af0aa23babc11176e46aec2eb683d561beb))
* **media:** keep the mimetype when the thumbnail can't be made ([5f59610](https://github.com/alindawou/baileys/commit/5f59610d2394db60ab6de1e0537603b09a22fd90))
* **qr:** update starforge to 0.3.3 and follow its new QR API ([e37d8f9](https://github.com/alindawou/baileys/commit/e37d8f97cc2b8ceccf363551bacda582dc375674))

## 1.3.4 — 2026-12-29

### Security
- Event buffer: a chat, contact or group id such as `__proto__` changed `Object.prototype` for the whole process, and its event was lost. Key store transactions treat such ids like any other too.
- Catalog images: only a URL whose host is really under `whatsapp.net` counts as already uploaded. `https://x.whatsapp.net.example.com`, or a file with `.whatsapp.net` in its name, was sent as is.
- Upload token: the base64 padding is removed with a linear regular expression.

### Added
- [SECURITY.md](SECURITY.md): how to report a vulnerability privately. The repository is now checked by `npm audit`, CodeQL, gitleaks and Dependabot.
- README: [Who Uses This?](README.md#who-uses-this), to list your project.

## 1.3.3 — 2026-12-25

### Fixed
- `productCreate`, `productUpdate` and `productDelete` work again: they go to Facebook GraphQL with the business's own token, like WhatsApp Web, instead of the `w:biz:catalog` IQ WhatsApp no longer answers. The token comes from a nonce exchange with WhatsApp (two IQs and a `wa_ad_account_nonce` notification), is cached, and is fetched again once if Facebook rejects it. WhatsApp Business accounts only. Prices are in thousandths of the currency (5 000 XOF = `5000000`). Ported from `WhiskeySockets/Baileys` (`25713f1d64`, `cf8e080248`, `b9c6eedf07`, `89e46ff470`).

### Added
- `getCatalogProduct(productId, jid?)`: one product with all its images, from any business catalog (yours by default).
- `getOwnCatalog({ limit, cursor })`: your catalog as its owner sees it, hidden and pending products included.
- `setProductVisibility(productId, visible)`, `createCollection(name, productIds)`, `updateCollection(id, { name, add, remove })`, `deleteCollections(ids)`.

## 1.3.2 — 2026-12-25

### Fixed
- `getCatalog` and `getCollections` work again: they read any business catalog (yours by default) over WhatsApp Web's catalog GraphQL (`graph.whatsapp.com/graphql/catalog`, public app token, no session data sent) instead of the `w:biz:catalog` IQ WhatsApp no longer answers. Products also carry every image (`images`), `salePrice` and real `availability`. An account without a business catalog throws a 404 error. Pages hold at least 10 products. Ported from `WhiskeySockets/Baileys` (`4f1b4003a8`).

## 1.3.1 — 2026-12-25

### Fixed
- Communities: `communityMetadata`, `communityFetchAllParticipating`, `communityGetInviteInfo` and `communityUpdateDescription` read the `<group>` node WhatsApp now sends for a community (they failed with `Cannot read properties of undefined (reading 'attrs')`, and the participating list came back empty). `size` comes from the group's own count.

### Known issues
- WhatsApp answers `bad-request` to `communitySettingUpdate`, `communityMemberAddMode`, `communityJoinApprovalMode` and `communityToggleEphemeral` on a community (tested 2026-12-25); set them on its groups.

### Changed
- [Block67](https://github.com/Block67) is listed as maintainer (README, `contributors` in `package.json`); `author` and `bugs` link to GitHub.

## 1.3.0 — 2026-12-24

Ported from [`WhiskeySockets/Baileys`](https://github.com/WhiskeySockets/Baileys) (see `UPSTREAM_SYNC.md`).

### Added
- Chat themes: `sendMessage(jid, { chatTheme: { colorScheme?, wallpaper? } })` sets the colors and wallpaper of a group or private chat (`false` removes them); `chat-theme.update` reports changes. Shown by WhatsApp for Android only.
- Close friends and custom list statuses: `sendMessage('status@broadcast', content, { statusAudience: { name, emoji } })`, and `sock.updateStatusAudience(setting)` to choose who sees your statuses.
- `updateMemberLabel(jid, label, { showAdminBadge })` shows the "Admin" badge with your member tag; `group.member-tag.update` reports `showAdminBadge` and removed tags.
- A channel quiz can be asked with `correctAnswer` alone; the answer must be one of the options.
- `groupInvite` content takes `jpegThumbnail` and `groupType`.

### Fixed
- A group invite card is sent even when the group has no picture (it failed with `item-not-found`).
- `groupFetchAllParticipating` asks again for large groups that come back without their participants, and skips groups in error.
- Accepting an invite that needs admin approval returns the group jid; `groupRevokeInviteV4` reports a participant error.
- Missing group times are `undefined` instead of `NaN`.
- Communities: leaving, promoting and demoting admins, join approval mode, announcement group, participant phone numbers and addressing mode now match WhatsApp Web.

### Changed
- Releases after 1.3.0 are built by GitHub Actions when a `v*` tag is pushed, after the tests pass: staged on npm with trusted publishing (no npm token), then approved by the maintainer with 2FA; published to GitHub Packages directly. See `RELEASING.md`.
- Tests run on every push and pull request (Node 22 and 24).
- The `preinstall` Node version check is removed: npm 12 no longer runs install scripts by default. `engines` declares the supported Node versions.
- Node 22 or later is now required (`engines`: `>=22`). Node 20 reached its end of life in April 2026, and on Node 20 the bundled `@itsliaaa/starforge` needs the optional `better-sqlite3` package, without which it fails at runtime.

## 1.2.1 — 2026-12-24

### Added
- `sock.newsletterReactionMode(jid, 'ALL' | 'BASIC' | 'NONE')`: which reactions followers may leave on a channel.
- `channelInvite` message content: the "Follow channel" card (`newsletterFollowerInviteMessageV2`).

### Fixed
- Answers to channel questions now reach the admins: questions carry `<meta questiontype="question"/>` like WhatsApp's own, and no `messageSecret`.
- `newsletterFetchViews` returned no text for channel questions.
- Channel notifications sent as a bare data object (`xwa2_notify_newsletter_on_join`, `xwa2_notify_newsletter_on_metadata_update`) were logged as invalid; settings changes now emit `newsletter-settings.update`.

### Changed
- Default WhatsApp Web version bumped to `2.3000.1060696341`.

## 1.2.0 — 2026-12-24

### Added
- `sock.newsletterFetchViews(jid, { kind, count })`: view counts of a channel's latest posts or statuses (admins only). `newsletterFetchMessages` also keeps `views` on each post.
- Channel statuses (24 h): `sendMessage(newsletterJid, content, { newsletterStatus: true })`.
- Channel questions: `sendMessage(newsletterJid, { text, question: true })`; followers answer with a Reply button.
- ANTI-BAN.md: how to read undelivered messages (463, 479) from `messages.update`.

### Fixed
- `newsletterCreate` reads the new `xwa2_notify_newsletter_on_join` key; it failed since WhatsApp stopped filling `xwa2_newsletter_create`.
- The newsletter layer used `logger` without defining it, so a post that failed to decode threw.

## 1.1.0 — 2026-12-23

Synced with [`@itsliaaa/baileys`](https://github.com/itsliaaa/baileys) 0.5.6 (from 0.3.16).

### Added
- `sock.createRouter()`: message router with commands (with or without prefix), text patterns, button handlers, message type handlers, menus (buttons or list, sub menus, typed number answers), middlewares, per-chat session and fallback.
- From upstream: `form_message` native flow, `HttpError` and `lib/Addon` helpers (cache, mutex, queue, QR, file type and audio waveform).

### Changed
- `fetchLatestBaileysVersion` reads the live version from web.whatsapp.com first, then the WhiskeySockets list, then the default, and returns which one it used in `source`.
- Default WhatsApp Web version bumped to `2.3000.1060532718`.
- From upstream: dependencies replaced by `@itsliaaa/starforge` (pre-release, pinned to `0.0.0-alpha.13`) and `whatsapp-rust-bridge`. `@hapi/boom` and `pino` are gone: errors are `HttpError` (still exposes `isBoom` and `output.statusCode`) and the default logger is silent. Pass your own `logger` to see logs.
- From upstream: file and SQLite auth states write atomically behind a mutex, sticker packs are built in parallel, and messages are re-sent after a phash mismatch.
- Conversational form default messages and keywords are now in English, and emojis were removed from docs, logs and default texts.

### Fixed
- The demo app no longer reconnects after a 401 (logged out) or 403 (account refused). ANTI-BAN.md had the two codes mixed up.

### Removed
- Source maps (dropped upstream).

## 1.0.0 — 2026-09-24

First release of `@alindawou/baileys`, forked from [`@itsliaaa/baileys`](https://github.com/itsliaaa/baileys) 0.3.18 (itself based on [WhiskeySockets/Baileys](https://github.com/WhiskeySockets/Baileys)).

### Added
- `sock.createForm()`: conversational forms (text, number, phone, email, date, choice, yes/no, location and media fields) with validation, back/cancel/skip keywords, conditional fields, timeout and summary confirmation. Also `sock.isFormReply()`, `sock.cancelForm()` and `sock.getActiveForms()`.
- `liveLocation` message content.
- Regression test suite (`npm test`).

### Fixed
- Default WhatsApp Web version bumped to `2.3000.1043857760`, and `fetchLatestBaileysVersion` now reads the version validated by upstream maintainers (it used to 404).
- Windows browsers advertise `WIN_HYBRID` instead of the rejected `WIN32` sub-platform.
- Message ids no longer contain the `STARFALL` fork signature.
- `getCatalog` / `getCollections` throw a 408 error instead of silently returning an empty catalog when WhatsApp does not answer.
- Profile picture tc token nesting, shared `AsyncLocalStorage` (memory leak) and Android browser support (ported from itsliaaa/baileys).

### Removed
- Payment features that do not work in Africa: payment invite, request payment, invoice and order messages, `review_and_pay` / `payment_info` native flows.
- Hidden newsletter annotation added to every sent image and video.
- Rich response messages (code blocks, tables, links).

### Changed
- Package renamed to `@alindawou/baileys`; default product currency is `XOF`.
