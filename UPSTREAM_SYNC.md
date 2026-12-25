# Upstream sync

This fork has no git history in common with the projects it follows, so changes are ported by hand.
This file records what was looked at, what was taken and what is still to review, so nothing is missed
or ported twice.

## Sources

| Source | Repository | Last synced or reviewed |
|---|---|---|
| Base of the fork | [`itsliaaa/baileys`](https://github.com/itsliaaa/baileys) | 0.5.6 (fork 1.1.0, 2026-12-23) |
| Original Baileys | [`WhiskeySockets/Baileys`](https://github.com/WhiskeySockets/Baileys), remote `upstream`, branch `master` | commit titles reviewed from 2026-12-20 up to `247bdfc414` (2026-12-24) |

To list what came after the last review:

```bash
git fetch upstream
git log --no-merges --format='%h %cs %s' 247bdfc414..upstream/master | grep -E ' (feat|fix)'
```

## How to port a batch

1. Pick commits from the list above, fixes first (disconnections, decryption, retries, groups).
2. Check the fork does not already have it: `itsliaaa/baileys` may have brought it in.
3. One branch per batch. Port the TypeScript change into `lib/*.js` (and its `.d.ts` if the fork has one), add a test in `test/`.
4. `npm test`, then a real check with the test session before the release.
5. Note the batch below, with the upstream commits it covers.

## Ported

| Fork branch | Upstream commits | What |
|---|---|---|
| `fix/group-invite-no-picture` | `6c77904411` | group invite card sent when the group has no picture; `jpegThumbnail`, `groupType` |
| `feat/channel-quiz` | `f4703c9635` | `correctAnswer` alone makes a channel quiz; checks (the fork already had quizzes with `pollType: 1`) |
| `fix/groups-communities` | `975322ade4`, `a7d567ad73` | large truncated groups fetched in batches; community stanzas and metadata as in WA Web |
| `feat/member-tag-admin-badge` | `2eb98d79fa` | `showAdminBadge` on member tags |
| `feat/chat-themes` | `95adc2b9a5`, `2d0b3c0606` | chat themes, `chat-theme.update` |
| `feat/status-audience` | `03147bf951`, `f283d80a35`, `aea25b2762`, `d0a2533d78`, `dd5d706c1b` | close friends and custom list statuses, `updateStatusAudience` |
| `fix/catalog-graphql` | `4f1b4003a8` (public part) | `getCatalog` / `getCollections` over WA Web's catalog GraphQL with the public app token, any business (ours included); own-catalog writes over Facebook GraphQL not ported |
| `feat/catalog-writes` | `25713f1d64`, `cf8e080248`, `b9c6eedf07`, `89e46ff470` (parts) | product create, edit, delete and visibility, collections create, edit, delete, single product and own catalog over Facebook GraphQL with the business token; collection reorder, cart and orders over GraphQL not ported |

Real checks (2026-12-24): group invite card and channel quiz shown on the phone. The chat theme was accepted by
the server but not shown yet on the test phone (to confirm). A group invite card needs a personal (v4) invite
code to be accepted: the code of an invite link is not enough, in upstream as well.

## Seen, not reviewed yet (2026-12-20 to 2026-12-24)

About 200 `feat`/`fix` commits. Only their titles were read. Most likely worth a look, by theme:

- **Connection and sending stability**: answering server pings (`f9fb7801a2`), closing (`6ad11c9d8a`, `93629ad399`, `aafea880cb`, `5ba351995e`), version fetch that hangs (`710cd53322`), registration ID range (`33bb00478f`), GCM tag length (`fc0407279e`).
- **Retries and resends**: about 20 `fix(retry)` commits (`9cb5a16c60`, `8e12244cd7`, `80120c8e43`, `d173152173`…).
- **Group sender keys**: `cedcd1aedc`, `53e1d2bced`, `ee7795c819`, `4a325a9d4d`, `51157ffe53`, `6be0d70a06`, `8ecd5de9e2`, `11144b2612`.
- **Anti-ban related**: reachout timelock refreshed after error 463 (`37f3c212c6`), statuses sent to every device of `statusJidList` (`102461ae23`).
- **LID and usync**: `12d3da8ac9`, `d6f2ae5bdb`, `f0eee3eb37`, `2a2b0e459c` (LIDs in `onWhatsApp`).
- **App state**: `f1c10a8662`, `3e60fe1b84`, `79928a19db`, `0a0c0ab153`.
- **Features**: sending poll votes, event answers and keeps (`34ec72edf1`), editing and cancelling events (`f890bdc31a`), Meta AI inline (`22bd210eea`), poll `hideParticipantName` and added options (`3e7a7ca17f`), document title and page count (`6a25b9bd25`), asking the phone for recent conversations (`3b18cd116c`), passkey request while linking (`7bdebbd14b`), dropping non-admin messages in admin-only groups (`70772e3216`).

Commits from 2026-12-01 to 2026-12-19 (about 370 `feat`/`fix`) have not been looked at at all.
