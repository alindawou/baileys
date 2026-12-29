# @alindawou/baileys

<p align="center">
   Enhanced Baileys v7 with fixes for newsletter media uploads, plus support for interactive messages, albums, and additional message types.
   <br><br>
   <a href="https://www.npmjs.com/package/@alindawou/baileys">
      <img src="https://img.shields.io/npm/v/@alindawou/baileys?style=for-the-badge&logo=npm"/>
   </a>
   <a href="https://www.npmjs.com/package/@alindawou/baileys">
      <img src="https://img.shields.io/npm/dm/@alindawou/baileys?style=for-the-badge&logo=npm"/>
   </a>
   <a href="https://github.com/alindawou/baileys">
      <img src="https://img.shields.io/github/stars/alindawou/baileys?style=for-the-badge&logo=github"/>
   </a>
   <a href="https://github.com/alindawou/baileys/actions/workflows/tests.yml">
      <img src="https://img.shields.io/github/actions/workflow/status/alindawou/baileys/tests.yml?branch=main&label=tests&style=for-the-badge&logo=github"/>
   </a>
   <a href="LICENSE">
      <img src="https://img.shields.io/badge/license-MIT-blue?style=for-the-badge"/>
   </a>
   <a href="https://nodejs.org">
      <img src="https://img.shields.io/badge/node-%3E%3D22-339933?logo=node.js&labelColor=green&logoColor=white&style=for-the-badge"/>
   </a>
   <a href="#">
      <img src="https://img.shields.io/badge/ESM-only?logo=javascript&labelColor=yellow&logoColor=black&style=for-the-badge"/>
   </a>
</p>

### Table of Contents
- [Table of Contents](#table-of-contents)
- [Highlights](#highlights)
- [Internal Adjustments](#internal-adjustments)
- [Messages Handling & Compatibility](#messages-handling--compatibility)
- [Additional Message Options](#additional-message-options)
- [Installation](#installation)
   - [Import (ESM & CJS)](#import-esm--cjs)
- [Connect to WhatsApp (Quick Step)](#connect-to-whatsapp-quick-step)
   - [Auth State](#auth-state)
- [Implementing Data Store](#implementing-data-store)
- [WhatsApp IDs Explain](#whatsapp-ids-explain)
- [Sending Messages](#sending-messages)
   - [Text](#text)
   - [Mention](#mention)
   - [Reaction](#reaction)
   - [Pin Message](#pin-message)
   - [Keep Chat](#keep-chat)
   - [Chat Theme](#chat-theme)
   - [Forward Message](#forward-message)
   - [Contact](#contact)
   - [Location](#location)
   - [Live Location](#live-location)
   - [Event](#event)
   - [Group Invite](#group-invite)
   - [Channel Invite](#channel-invite)
   - [Product](#product)
   - [Poll](#poll)
   - [Button Response](#button-response)
   - [Status Mention](#status-mention)
- [Sending Media Messages](#sending-media-messages)
   - [Image](#image)
   - [Video](#video)
   - [Sticker](#sticker)
   - [Audio](#audio)
   - [Document](#document)
   - [Album (Image & Video)](#album-image--video)
   - [Sticker Pack](#sticker-pack)
- [Sending Interactive Messages](#sending-interactive-messages)
   - [Buttons](#buttons)
   - [List](#list)
   - [Interactive](#interactive)
   - [Hydrated Template](#hydrated-template)
   - [Conversational Form](#conversational-form)
   - [Message Router (Commands & Menus)](#message-router-commands--menus)
- [Other Message Options](#other-message-options)
   - [AI Icon](#ai-icon)
   - [Ephemeral](#ephemeral)
   - [External Ad Reply](#external-ad-reply)
   - [Group Status](#group-status)
   - [Channel Status](#channel-status)
   - [Close Friends Status](#close-friends-status)
   - [Channel Question](#channel-question)
   - [Lottie Sticker](#lottie-sticker)
   - [Raw](#raw)
   - [Secure Meta Service Label](#secure-meta-service-label)
   - [Spoiler](#spoiler)
   - [View Once](#view-once)
   - [View Once V2](#view-once-v2)
   - [View Once V2 Extension](#view-once-v2-extension)
- [Modify Messages](#modify-messages)
   - [Delete Messages](#delete-messages)
   - [Edit Messages](#edit-messages)
- [Additional Contents](#additional-contents)
   - [Find User ID (JID|PN/LID)](#find-user-id-jidpnlid)
   - [Request Custom Pairing Code](#request-custom-pairing-code)
   - [Image Processing](#image-processing)
   - [Newsletter Management](#newsletter-management)
   - [Group Management](#group-management)
   - [Community Management](#community-management)
   - [Profile Management](#profile-management)
   - [Business Management](#business-management)
   - [Privacy Management](#privacy-management)
   - [Events](#events)
- [Who Uses This?](#who-uses-this)
- [Fork Base](#fork-base)
- [Credits](#credits)
- [Disclaimer](#disclaimer)

### Highlights

This fork designed for production use with a focus on clarity and safety:

- No obfuscation. Easy to read and audit.
- No auto-follow channel (newsletter) behavior.


### Internal Adjustments
- Fixed an issue where media could not be sent to newsletters due to an upstream issue.
- Reintroduced [`makeInMemoryStore`](#implementing-data-store) with a minimal ESM adaptation and small adjustments for Baileys v7.
- Switched FFmpeg execution from `exec` to `spawn` for safer process handling.
- Added [`@napi-rs/image`](https://www.npmjs.com/package/@napi-rs/image) as a supported image processing backend in [`getImageProcessingLibrary()`](#image-processing), offering a balance between performance and compatibility.

### Messages Handling & Compatibility
- Expanded messages support for:
   - [Album Message](#album-image--video)
   - [Group Status Message](#group-status)
   - [Interactive Message](#sending-interactive-messages) (buttons, lists, native flows, templates, carousels).
   - [Status Mention Message](#status-mention)
   - [Sticker Pack Message](#sticker-pack)
- Simplified sending messages with ad thumbnail using [`externalAdReply`](#external-ad-reply), without requiring manual `contextInfo`.
- Added support for quoting messages inside channel (newsletter). **[NEW]**
- Added support for [custom button icon](#interactive). **[NEW]**

### Additional Message Options
- Added optional boolean flags for message handling:  
   - [`ai`](#ai-icon) - AI icon on message
   - [`mentionAll`](#mention) - Mention all group participants without requiring their JIDs in `mentions` or `mentionedJid` **[NEW]**
   - [`ephemeral`](#ephemeral), [`groupStatus`](#group-status), [`isLottie`](#lottie-sticker), [`spoiler`](#spoiler), [`viewOnce`](#view-once), [`viewOnceV2`](#view-once-v2), [`viewOnceV2Extension`](#view-once-v2-extension), [`interactiveAsTemplate`](#interactive) - Message wrappers
   - [`secureMetaServiceLabel`](#secure-meta-service-label) - Secure meta service label on message **[NEW]**
   - [`raw`](#raw) - Build your message manually **(DO NOT USE FOR EXPLOITATION)**

### Installation

- Via `package.json`

<!-- x-release-please-start-version -->
```json
# NPM (pin an exact version, then upgrade on purpose after reading CHANGELOG.md)
"dependencies": {
   "@alindawou/baileys": "1.3.4"
}

# GitHub, at a release tag
"dependencies": {
   "@alindawou/baileys": "github:alindawou/baileys#v1.3.4"
}
```
<!-- x-release-please-end -->

- Via terminal

```bash
# NPM
npm i --save-exact @alindawou/baileys

# GitHub Packages (needs a GitHub token with read:packages in ~/.npmrc)
npm i --save-exact @alindawou/baileys --registry=https://npm.pkg.github.com
```

> [!TIP]
> Releases follow semver: `1.3.x` only fixes bugs, `1.x.0` adds features, `2.0.0` would change the API. From 1.3.1 on, each release is tested and staged by GitHub Actions with npm provenance, then approved by the maintainer with 2FA before it goes live. See [RELEASING.md](RELEASING.md).

#### Import (ESM & CJS)

```javascript
// --- ESM
import { makeWASocket } from '@alindawou/baileys'

// --- CJS (tested and working on Node.js 24)
const { makeWASocket } = require('@alindawou/baileys')
```

### Connect to WhatsApp (Quick Step)

```javascript
import { makeWASocket, delay, DisconnectReason, useMultiFileAuthState } from '@alindawou/baileys'
import { Boom } from '@hapi/boom'
import pino from 'pino'

// --- Connect with pairing code
const myPhoneNumber = '6288888888888'

const logger = pino({ level: 'silent' })

const connectToWhatsApp = async () => {
   const { state, saveCreds } = await useMultiFileAuthState('session')
    
   const sock = makeWASocket({
      logger,
      auth: state
   })

   sock.ev.on('creds.update', saveCreds)

   sock.ev.on('connection.update', (update) => {
      const { connection, lastDisconnect } = update
      if (connection === 'connecting' && !sock.authState.creds.registered) {
         await delay(1500)
         const code = await sock.requestPairingCode(myPhoneNumber)
         console.log('Pairing code', ':', code)
      }
      else if (connection === 'close') {
         const shouldReconnect = new Boom(connection?.lastDisconnect?.error)?.output?.statusCode !== DisconnectReason.loggedOut
         console.log('Connection closed because', lastDisconnect.error, ', reconnecting ', shouldReconnect)
         if (shouldReconnect) {
            connectToWhatsApp()
         }
      }
      else if (connection === 'open') {
         console.log('Successfully connected to WhatsApp')
      }
   })

   sock.ev.on('messages.upsert', async ({ messages }) => {
      for (const message of messages) {
         if (!message.message) continue

         console.log('Got new message', ':', message)
         await sock.sendMessage(message.key.remoteJid, {
            text: 'Hello world'
         })
      }
   })
}

connectToWhatsApp()
```

#### Auth State

> [!NOTE]
> You can use the experimental `useSingleFileAuthState` and `useSqliteAuthState` as an alternative to `useMultiFileAuthState`. However, `useSingleFileAuthState` already includes an internal caching mechanism, so there is no need to wrap `state.keys` with `makeCacheableSignalKeyStore`.

### Implementing Data Store

> [!CAUTION]
> I highly recommend building your own data store, as keeping an entire chat history in memory can lead to excessive RAM usage.

```javascript
import { makeWASocket, makeInMemoryStore, delay, DisconnectReason, useMultiFileAuthState } from '@alindawou/baileys'
import { Boom } from '@hapi/boom'
import pino from 'pino'

const myPhoneNumber = '6288888888888'

// --- Create your store path
const storePath = './store.json'

const logger = pino({ level: 'silent' })

const connectToWhatsApp = async () => {
   const { state, saveCreds } = await useMultiFileAuthState('session')
    
   const sock = makeWASocket({
      logger,
      auth: state
   })

   const store = makeInMemoryStore({
      logger,
      socket: sock
   })

   store.bind(sock.ev)

   sock.ev.on('creds.update', saveCreds)

   sock.ev.on('connection.update', (update) => {
      const { connection, lastDisconnect } = update
      if (connection === 'connecting' && !sock.authState.creds.registered) {
         await delay(1500)
         const code = await sock.requestPairingCode(myPhoneNumber)
         console.log('Pairing code', ':', code)
      }
      else if (connection === 'close') {
         const shouldReconnect = new Boom(connection?.lastDisconnect?.error)?.output?.statusCode !== DisconnectReason.loggedOut
         console.log('Connection closed because', lastDisconnect.error, ', reconnecting ', shouldReconnect)
         if (shouldReconnect) {
            connectToWhatsApp()
         }
      }
      else if (connection === 'open') {
         console.log('Successfully connected to WhatsApp')
      }
   })

   sock.ev.on('chats.upsert', () => {
      console.log('Got chats', store.chats.all())
   })

   sock.ev.on('contacts.upsert', () => {
      console.log('Got contacts', Object.values(store.contacts))
   })

   // --- Read store from file
   store.readFromFile(storePath)

   // --- Save store every 3 minutes
   setInterval(() => {
      store.writeToFile(storePath)
   }, 180000)
}

connectToWhatsApp()
```

### WhatsApp IDs Explain

`id` is the WhatsApp ID, called `jid` and `lid` too, of the person or group you're sending the message to.
- It must be in the format `[country code][phone number]@s.whatsapp.net`
   - Example for people: `19999999999@s.whatsapp.net` and `12699999999@lid`.
   - For groups, it must be in the format `123456789-123345@g.us`.
- For Meta AI, it's `11111111111@bot`.
- For broadcast lists, it's `[timestamp of creation]@broadcast`.
- For stories, the ID is `status@broadcast`.

### Sending Messages

> [!NOTE]
> You can get the `jid` from `message.key.remoteJid` in the first example.

#### Text

```javascript
// --- Send a regular text message
sock.sendMessage(jid, {
   text: 'Hello'
}, {
   quoted: message
})

// --- Send a text message with a link preview
const urlA = 'https://www.npmjs.com/package/@alindawou/baileys'

sock.sendMessage(jid, {
   text: urlA + ' Check it out!',
   linkPreview: {
      'matched-text': urlA,
      title: '@alindawou/baileys',
      description: 'Underrated Baileys Fork',
      previewType: 0, // --- Use 1 for video playback in the link preview
      jpegThumbnail: fs.readFileSync('./path/to/image.jpg')
   }
})

// --- Send a text message with a large link preview and favicon
import { prepareWAMessageMedia } from '@alindawou/baileys'

const urlB = 'https://www.npmjs.com/package/@alindawou/baileys#readme'

const { imageMessage: image } = await prepareWAMessageMedia({
   image: {
      url: './path/to/image.jpg'
   }
}, {
   upload: sock.waUploadToServer,
   mediaTypeOverride: 'thumbnail-link'
})

// --- Set the thumbnail display size
image.height = 720
image.width = 480

sock.sendMessage(jid, {
   text: urlB + ' Check it out!',
   linkPreview: {
      'matched-text': urlB,
      title: '@alindawou/baileys',
      description: 'Underrated Baileys Fork',
      previewType: 0,
      jpegThumbnail: fs.readFileSync('./path/to/image.jpg'),
      highQualityThumbnail: image,
      linkPreviewMetadata: {
         linkMediaDuration: 0, // --- Duration in seconds (for video/audio content)
         socialMediaPostType: 1, // --- Enum: 0 = NONE, 1 = REEL, 2 = LIVE_VIDEO, 3 = LONG_VIDEO, 4 = SINGLE_IMAGE, 5 = CAROUSEL
      } // --- Additional metadata for large link preview
   },
   favicon: {
      url: './path/to/tiny-image.ico'
   }
})
```

#### Mention

```javascript
// --- Regular mention
sock.sendMessage(jid, {
   text: 'Hello @628123456789',
   mentions: ['628123456789@s.whatsapp.net']
}, {
   quoted: message
})

// --- Mention all
sock.sendMessage(jid, {
   text: 'Hello @all',
   mentionAll: true
}, {
   quoted: message
})
```

#### Reaction

```javascript
sock.sendMessage(jid, {
   react: {
      key: message.key,
      text: '\u2728' // the reaction must be an emoji
   }
})
```

#### Pin Message

```javascript
sock.sendMessage(jid, {
   pin: message.key,
   time: 86400, // --- Set the value in seconds: 86400 (1d), 604800 (7d), or 2592000 (30d)
   type: 1 // --- Or 2 to remove
})
```

#### Keep Chat

> [!NOTE]
> Keep Chat can only be used in chats or groups with disappearing messages enabled.

```javascript
sock.sendMessage(jid, {
   keep: message.key,
   type: 1 // --- Or 2 to remove
})
```

#### Chat Theme

The colors and wallpaper everyone in a group or private chat sees. Only WhatsApp for Android shows them (WhatsApp Web can't). In a group where only admins edit the group info, you must be an admin.

```javascript
// --- Colors only
sock.sendMessage(jid, { chatTheme: { colorScheme: 'Royal-Blue@Tonal' } })

// --- Solid wallpaper (one color, or { light, dark }), optional doodle color with alpha
sock.sendMessage(jid, { chatTheme: { wallpaper: { type: 'solid', color: '#FFEA28', doodleColor: '#0A0A0A40' } } })

// --- Built-in wallpapers: 'default', 'stock' (id) or 'animated' ('gradient', 'iridescent', 'aurora', 'lavaLamp')
sock.sendMessage(jid, { chatTheme: { wallpaper: { type: 'animated', id: 'aurora', dim: 0.3 } } })

// --- Your own picture
sock.sendMessage(jid, { chatTheme: { wallpaper: { type: 'custom', image: { url: './wallpaper.jpg' } } } })

// --- Remove the theme
sock.sendMessage(jid, { chatTheme: false })

// --- Someone changed it: { id, theme (null when removed), timestamp, author?, authorAlt? }
sock.ev.on('chat-theme.update', (change) => {})
```

#### Forward Message

```javascript
sock.sendMessage(jid, {
   forward: message,
   force: true // --- Optional
})
```

#### Contact

```javascript
const vcard = 'BEGIN:VCARD\n'
            + 'VERSION:3.0\n'
            + 'FN:Your Name\n'
            + 'ORG:Waitress;\n'
            + 'TEL;type=CELL;type=VOICE;waid=628123456789:+62 8123 4567 89\n'
            + 'END:VCARD'

sock.sendMessage(jid, {
   contacts: {
      displayName: 'Your Name',
      contacts: [
         { vcard }
      ]
   }
}, {
   quoted: message
})
```

#### Location

```javascript
sock.sendMessage(jid, {
   location: {
      degreesLatitude: 24.121231,
      degreesLongitude: 55.1121221,
      name: 'I am here'
   }
}, {
   quoted: message
})
```

#### Live Location

```javascript
sock.sendMessage(jid, {
   liveLocation: {
      degreesLatitude: 24.121231,
      degreesLongitude: 55.1121221,
      accuracyInMeters: 10,
      caption: 'Live location'
   }
}, {
   quoted: message
})
```

#### Event

```javascript
sock.sendMessage(jid, {
   event: {
      name: 'Meet & Mingle Party',
      description: 'Meet & Mingle Party is a fun, casual gathering to connect, chat, and build new relationships within the community.',
      call: 'audio', // --- Or "video", this field is optional
      startDate: new Date(Date.now() + 3600000),
      endDate: new Date(Date.now() + 28800000),
      isCancelled: false, // --- Optional
      isScheduleCall: false, // --- Optional
      extraGuestsAllowed: false, // --- Optional
      location: {
         name: 'Jakarta',
         degreesLatitude: -6.2,
         degreesLongitude: 106.8
      }
   }
}, {
   quoted: message
})
```

#### Group Invite

```javascript
const inviteCode = groupUrl
   .split('chat.whatsapp.com/')[1]
   ?.split('?')[0]

const groupJid = '1201111111111@g.us'
const groupName = '@alindawou/baileys'

sock.sendMessage(jid, {
   groupInvite: {
      inviteCode,
      inviteExpiration: Date.now() + 86400000,
      text: 'Hello, we invite you to join our group.',
      jid: groupJid,
      subject: groupName,
   }
}, {
   quoted: message
})
```

#### Channel Invite

> [!NOTE]
> Sends the "Follow channel" card. `thumbnail` (a JPEG buffer) is optional; without it the channel picture is used when it can be fetched.

```javascript
sock.sendMessage(jid, {
   channelInvite: {
      jid: '1231111111111@newsletter',
      name: '@alindawou/baileys',
      caption: 'Follow our channel for updates'
   }
})
```

#### Product

```javascript
import { randomUUID } from 'crypto'

sock.sendMessage(jid, {
   image: {
      url: './path/to/image.jpg'
   },
   body: 'Check my product here!',
   footer: '@alindawou/baileys',
   product: {
      currencyCode: 'XOF',
      description: 'Interesting product!',
      priceAmount1000: 70_000_000,
      productId: randomUUID(),
      productImageCount: 1,
      salePriceAmount1000: 65_000_000,
      signedUrl: 'https://www.npmjs.com/package/@alindawou/baileys',
      title: 'Starseed (Premium)',
      url: 'https://www.npmjs.com/package/@alindawou/baileys'
   },
   businessOwnerJid: '0@s.whatsapp.net'
})
```

#### Poll

```javascript
// --- Regular poll message
sock.sendMessage(jid, {
   poll: {
      name: 'Voting time',
      values: ['Yes', 'No'],
      selectableCount: 1,
      toAnnouncementGroup: false,
      endDate: new Date(Date.now() + 28800000), // --- Optional
      hideVoter: false, // --- Optional
      canAddOption: false // --- Optional
   }
}, {
   quoted: message
})

// --- Quiz (only for newsletter)
sock.sendMessage('1211111111111@newsletter', {
   poll: {
      name: 'Quiz',
      values: ['Yes', 'No'],
      correctAnswer: 'Yes' // must be one of values; pollType: 1 is optional
   }
}, {
   quoted: message
})

// --- Poll result
sock.sendMessage(jid, {
   pollResult: {
      name: 'Poll Result',
      votes: [{
         name: 'Nice',
         voteCount: 10
      }, {
         name: 'Nah',
         voteCount: 2
      }],
      pollType: 0 // Or 1 for quiz
   }
}, {
   quoted: message
})

// --- Poll update
sock.sendMessage(jid, {
   pollUpdate: {
      metadata: {},
      key: message.key,
      vote: {
         enclv: /* <Buffer> */,
         encPayload: /* <Buffer> */
      }
   }
}, {
   quoted: message
})
```

#### Button Response

```javascript
// --- Using buttonsResponseMessage
sock.sendMessage(jid, {
   type: 'plain',
   buttonReply: {
      id: '#Menu',
      displayText: 'Interesting Menu'
   }
}, {
   quoted: message
})

// --- Using interactiveResponseMessage
sock.sendMessage(jid, {
   flowReply: {
      format: 0,
      text: 'Response',
      name: 'menu_options',
      paramsJson: JSON.stringify({
         id: '#Menu',
         description: 'Interesting Menu'
      })
   }
}, {
   quoted: message
})

// --- Using listResponseMessage
sock.sendMessage(jid, {
   listReply: {
      title: 'See More',
      description: 'Interesting Menu',
      id: '#Menu'
   }
}, {
   quoted: message
})

// --- Using templateButtonReplyMessage
sock.sendMessage(jid, {
   type: 'template',
   buttonReply: {
      id: '#Menu',
      displayText: 'Interesting Menu',
      index: 1
   }
}, {
   quoted: message
})
```

#### Status Mention

```javascript
sock.sendMessage([jidA, jidB, jidC], {
   text: 'Hello!'
})
```

### Sending Media Messages

> [!NOTE]
> For media messages, you can pass a `Buffer` directly, or an object with either `{ stream: Readable }` or `{ url: string }` (local file path or HTTP/HTTPS URL).

#### Image

```javascript
sock.sendMessage(jid, {
   image: {
      url: './path/to/image.jpg'
   },
   caption: 'Superb'
}, {
   quoted: message
})
```

#### Video

```javascript
sock.sendMessage(jid, {
   video: {
      url: './path/to/video.mp4'
   },
   gifPlayback: false, // --- Set true if you want to send video as GIF
   ptv: false,  // --- Set true if you want to send video as PTV
   caption: 'Superb'
}, {
   quoted: message
})
```

#### Sticker

```javascript
sock.sendMessage(jid, {
   sticker: {
      url: './path/to/sticker.webp'
   }
}, {
   quoted: message
})
```

#### Audio

```javascript
sock.sendMessage(jid, {
   audio: {
      url: './path/to/audio.mp3'
   },
   ptt: false // --- Set true if you want to send audio as Voice Note
}, {
   quoted: message
})
```

#### Document

```javascript
sock.sendMessage(jid, {
   document: {
      url: './path/to/document.pdf'
   },
   mimetype: 'application/pdf',
   caption: 'My work!'
}, {
   quoted: message
})
```

#### Album (Image & Video)

```javascript
sock.sendMessage(jid, {
   album: [{
      image: {
         url: './path/to/image.jpg'
      },
      caption: '1st image'
   }, {
      video: {
         url: './path/to/video.mp4'
      },
      caption: '1st video'
   }, {
      image: {
         url: './path/to/image.jpg'
      },
      caption: '2nd image'
   }, {
      video: {
         url: './path/to/video.mp4'
      },
      caption: '2nd video'
   }]
}, {
   quoted: message
})
```

#### Sticker Pack

> [!IMPORTANT]
> If `sharp` or `@napi-rs/image` is not installed, the `cover` and `stickers` must already be in WebP format.

```javascript
sock.sendMessage(jid, {
   cover: {
      url: './path/to/image.webp'
   },
   stickers: [{
      data: {
         url: './path/to/image.webp'
      }
   }, {
      data: {
         url: './path/to/image.webp'
      }
   }, {
      data: {
         url: './path/to/image.webp'
      }
   }],
   name: 'My Sticker Pack',
   publisher: 'Your Name',
   description: '@alindawou/baileys'
}, {
   quoted: message
})
```

### Sending Interactive Messages

#### Buttons

```javascript
// --- Regular buttons message
sock.sendMessage(jid, {
   text: 'Buttons!',
   footer: '@alindawou/baileys',
   buttons: [{
      text: 'SignUp',
      id: '#SignUp'
   }]
}, {
   quoted: message
})

// --- Buttons with Media & Native Flow
sock.sendMessage(jid, {
   image: {
      url: './path/to/image.jpg'
   },
   caption: 'Buttons and Native Flow!',
   footer: '@alindawou/baileys',
   buttons: [{
      text: 'Rating',
      id: '#Rating'
   }, {
      text: 'Select',
      sections: [{
         title: 'Section 1',
         rows: [{
            header: '',
            title: 'Secret Ingredient',
            description: '',
            id: '#SecretIngredient'
         }]
      }, {
         title: 'Section 2',
         highlight_label: 'Popular',
         rows: [{
            header: '',
            title: 'Coupon',
            description: '',
            id: '#CouponCode'
         }]
      }]
   }]
}, {
   quoted: message
})
```

#### List

> [!NOTE]
> It only works in private chat (`@s.whatsapp.net`).

```javascript
sock.sendMessage(jid, {
   text: 'List!',
   footer: '@alindawou/baileys',
   buttonText: 'Select',
   title: 'Hello',
   sections: [{
      title: 'Menu 1',
      rows: [{
         title: 'AI',
         description: '',
         rowId: '#AI'
      }]
   }, {
      title: 'Menu 2',
      rows: [{
         title: 'Search',
         description: '',
         rowId: '#Search'
      }]
   }]
}, {
   quoted: message
})
```

#### Interactive

```javascript
// --- Native Flow
sock.sendMessage(jid, {
   image: {
      url: './path/to/image.jpg'
   },
   caption: 'Interactive!',
   footer: '@alindawou/baileys',
   optionText: 'Select Options', // --- Optional, wrap all native flow into a single list
   optionTitle: 'Select Options', // --- Optional
   offerText: 'Newest Coupon!', // --- Optional, add an offer into message
   offerCode: '@alindawou/baileys', // --- Optional
   offerUrl: 'https://www.npmjs.com/package/@alindawou/baileys', // --- Optional
   offerExpiration: Date.now() + 3_600_000, // --- Optional
   nativeFlow: [{
      text: 'Greeting',
      id: '#Greeting',
      icon: 'review' // --- Optional
   }, {
      text: 'Call',
      call: '628123456789'
   }, {
      text: 'Copy',
      copy: '@alindawou/baileys'
   }, {
      text: 'Source',
      url: 'https://www.npmjs.com/package/@alindawou/baileys',
      useWebview: true // --- Optional
   }, {
      text: 'Select',
      sections: [{
         title: 'Section 1',
         rows: [{
            header: '',
            title: 'Coupon',
            description: '',
            id: '#CouponCode'
         }]
      }, {
         title: 'Section 2',
         highlight_label: 'Popular',
         rows: [{
            header: '',
            title: 'Secret Ingredient',
            description: '',
            id: '#SecretIngredient'
         }]
      }],
      icon: 'default' // --- Optional
   }],
   interactiveAsTemplate: false, // --- Optional, wrap the interactive message into a template
}, {
   quoted: message
})

// --- Carousel & Native Flow
sock.sendMessage(jid, {
   text: 'Interactive with Carousel!',
   footer: '@alindawou/baileys',
   cards: [{
      image: {
         url: './path/to/image.jpg'
      },
      caption: 'Image 1',
      footer: 'Pinterest',
      nativeFlow: [{
         text: 'Source',
         url: 'https://www.npmjs.com/package/@alindawou/baileys',
         useWebview: true
      }]
   }, {
      image: {
         url: './path/to/image.jpg'
      },
      caption: 'Image 2',
      footer: 'Pinterest',
      offerText: 'New Coupon!',
      offerCode: '@alindawou/baileys',
      offerUrl: 'https://www.npmjs.com/package/@alindawou/baileys',
      offerExpiration: Date.now() + 3_600_000,
      nativeFlow: [{
         text: 'Source',
         url: 'https://www.npmjs.com/package/@alindawou/baileys'
      }]
   }, {
      image: {
         url: './path/to/image.jpg'
      },
      caption: 'Image 3',
      footer: 'Pinterest',
      optionText: 'Select Options',
      optionTitle: 'Select Options',
      offerText: 'New Coupon!',
      offerCode: '@alindawou/baileys',
      offerUrl: 'https://www.npmjs.com/package/@alindawou/baileys',
      offerExpiration: Date.now() + 3_600_000,
      nativeFlow: [{
         text: 'Product',
         id: '#Product',
         icon: 'default'
      }, {
         text: 'Source',
         url: 'https://www.npmjs.com/package/@alindawou/baileys'
      }]
   }]
}, {
   quoted: message
})

// --- Native Flow with Audio in the Footer
sock.sendMessage(jid, {
   text: 'Music in the footer!',
   audioFooter: {
      url: './path/to/audio.mp3'
   }, // --- Like other media upload methods, buffers and streams are supported
   nativeFlow: [{
      text: 'Good, next',
      id: '#Next',
      icon: 'review'
   }, {
      text: 'Skip',
      id: '#Skip',
      icon: 'default'
   }]
}, {
   quoted: message
})
```

#### Hydrated Template

```javascript
sock.sendMessage(jid, {
   title: 'Hello',
   image: {
      url: './path/to/image.jpg'
   },
   caption: 'Template!',
   footer: '@alindawou/baileys',
   templateButtons: [{
      text: '?? Tap Here',
      id: '#Order'
   }, {
      text: 'Source',
      url: 'https://www.npmjs.com/package/@alindawou/baileys'
   }, {
      text: 'Call',
      call: '628123456789'
   }]
}, {
   quoted: message
})
```

#### Conversational Form

Ask a contact a series of questions in a private chat, one at a time. Every answer is validated, and the promise resolves with all the answers once the form ends. It only sends regular messages (text, buttons, lists), so it works on Android, iOS and WhatsApp Web.

```javascript
const form = sock.createForm({
   title: 'Pastry order',
   timeoutMs: 10 * 60_000, // --- Optional, 0 disables it (default 10 min)
   confirm: true, // --- Optional, summary with Confirm / Start over / Cancel buttons (default true)
   fields: [
      { key: 'name', label: 'Name', question: 'What is your name?', min: 3 },
      { key: 'product', label: 'Product', type: 'choice', question: 'Which product?',
        options: [{ id: 'cake', text: 'Cake' }, { id: 'pie', text: 'Pie' }] }, // --- ≤ 3 options: buttons, more: a list
      { key: 'quantity', label: 'Quantity', type: 'number', question: 'How many?', min: 1, max: 20, integer: true },
      { key: 'delivery', label: 'Delivery', type: 'yesno', question: 'Do you want it delivered?' },
      { key: 'address', label: 'Address', type: 'location', question: 'Send your location',
        when: answers => answers.delivery === true }, // --- Only asked when the condition is true
      { key: 'phone', label: 'Phone', type: 'phone', question: 'Your phone number?', defaultCountryCode: '229' },
      { key: 'note', label: 'Comment', question: 'Any comment?', optional: true } // --- Contact can type "skip"
   ]
})

const result = await form.ask(jid, { intro: 'Hello! A few questions about your order.' })

if (result.status === 'completed') {
   console.log(result.answers) // { name: 'Boda', product: 'cake', quantity: 4, delivery: true, address: { latitude, longitude }, ... }
   console.log(result.labels)  // { product: 'Cake', delivery: 'Yes' }
}
// --- Other statuses: 'cancelled' | 'timeout' | 'replaced' (a new form was started) | 'closed' (connection closed)

// --- Answers are consumed by the form: skip them in your own handlers
sock.ev.on('messages.upsert', ({ messages }) => {
   for (const message of messages) {
      if (sock.isFormReply(message)) continue
      // ...
   }
})
```

| Type | Contact sends | Value |
|---|---|---|
| `text` (default) | text (`min`, `max`, `pattern`) | `string` |
| `number` | number (`min`, `max`, `integer`) | `number` |
| `phone` | phone number (`defaultCountryCode`) | digits, e.g. `'2290197000000'` |
| `email` | email | `string` (lowercase) |
| `date` | `DD/MM/YYYY` or `YYYY-MM-DD` (`future`, `past`) | `Date` |
| `choice` | button, list row, option text or its number | option `id` |
| `yesno` | Yes / No button, or "yes" / "no" | `boolean` |
| `location` | location, or typed address (`allowText`) | `{ latitude, longitude }` or `{ address }` |
| `image` `video` `audio` `document` `media` | file (`mimetypes`) | `{ type, mimetype, caption, fileName, message }` — download it with `downloadMediaMessage(value.message, 'buffer')` |

Every field also accepts `optional`, `when(answers)`, `validate(value, answers)` (return `true`, or an error message to send back), `error` and `label`. The contact can type **cancel** (stop the form), **back** (previous question) or **skip** (leave an optional field empty). Also available: `form.cancel(jid, notify)`, `form.isActive(jid)`, `sock.cancelForm(jid)` and `sock.getActiveForms()`.

Every message sent to the contact and every keyword can be replaced, for example to translate the form into your customers' language:

```javascript
const form = sock.createForm({
   fields: [/* ... */],
   keywords: { cancel: ['cancel', 'quit'], back: ['back', 'previous'], skip: ['skip', 'next'] },
   texts: {
      hint: '_Type "quit" to stop or "previous" to go back._',
      confirm: 'Place order',
      completed: 'Your order is confirmed!',
      step: (index, total, question) => `(${index}/${total}) ${question}`
   }
})
```

> [!NOTE]
> Replies often come from the contact's LID (`xxx@lid`) rather than their phone number. The form resolves both, so pass whichever JID you have. Sessions live in memory and are lost when the process restarts.

#### Message Router (Commands & Menus)

Build a bot without parsing `messages.upsert` yourself: register commands, text patterns, button handlers, message type handlers and menus, and the router calls the right one. Each chat is handled in order, and messages answering a running form are left to the form.

```javascript
const bot = sock.createRouter({
   prefix: ['', '/', '!'], // --- Optional, '' allows commands without prefix (default ['', '/', '!', '.'])
   groups: false, // --- Optional, handle group messages (default false)
   onError: (error, ctx) => ctx.reply('Something went wrong, please try again.') // --- Optional
})

// --- Commands: "menu", "/order 2 cakes" → ctx.command = 'order', ctx.args = ['2', 'cakes']
bot.command(['menu', 'start'], ctx => ctx.showMenu('main'), { description: 'Show the main menu' })
bot.command('order', ctx => ctx.reply(`Ordering: ${ctx.argText}`), { description: 'Place an order' })
bot.command('help', ctx => ctx.reply(bot.help()))

// --- Menus: up to 3 options are sent as buttons, more as a list
bot.menu('main', {
   text: 'Welcome to our shop!',
   footer: 'Pastry shop',
   numbered: true, // --- Optional, also lists "1. Products"... so the contact can answer with a number
   options: [
      { id: 'products', text: 'Products', menu: 'products' }, // --- Opens another menu
      { id: 'hours', text: 'Opening hours', run: ctx => ctx.reply('Every day, 8am - 8pm') },
      { id: 'signup', text: 'Create an account', run: async ctx => {
         const result = await ctx.ask({ fields: [{ key: 'name', question: 'What is your name?' }] }) // --- Conversational form
         if (result.status === 'completed') await ctx.reply(`Welcome ${result.answers.name}!`)
      } }
   ]
})
bot.menu('products', {
   text: 'Choose a product',
   buttonText: 'See products',
   options: ['Cake', 'Pie', 'Cookies', { id: 'back', text: 'Back', menu: 'main' }]
})

// --- Free text, button ids and message types
bot.hears(/^(hi|hello)\b/i, ctx => ctx.reply(`Hello ${ctx.pushName}!`))
bot.button(/^product:(\d+)$/, ctx => ctx.reply(`Product ${ctx.match[1]}`))
bot.on('location', ctx => ctx.reply(`Got your location: ${ctx.location.latitude}, ${ctx.location.longitude}`))

// --- Middlewares run before every handler
bot.use(async (ctx, next) => {
   console.log(ctx.sender, ctx.text)
   await next()
})

// --- Nothing matched
bot.fallback(ctx => ctx.showMenu('main'))
```

The handler context (`ctx`) gives you the message (`message`, `key`, `jid`, `sender`, `isGroup`, `pushName`, `type`, `text`, `id`, `location`, `media`), the match (`command`, `args`, `argText`, `match`, `menu`, `option`) and helpers: `reply(textOrContent)`, `react(emoji)`, `typing(ms)`, `showMenu(name)`, `ask(formDefinition)` and `session`, a per-chat object you can use as memory.

Handlers are tried in this order: menu options (clicked, or typed as a number or option text after a menu was shown), buttons, commands, `hears`, message types, then `fallback`. Message types are `text`, `image`, `video`, `audio`, `document`, `sticker`, `location`, `contact`, `poll` and `reaction`. Use `bot.stop()` / `bot.start()` to pause the router, `bot.sendMenu(jid, name)` to send a menu outside a handler and `bot.handle(message)` to route a message yourself.

### Other Message Options

#### AI Icon

> [!NOTE]
> It only works in private chat (`@s.whatsapp.net`).

```javascript
sock.sendMessage(jid, {
   image: {
      url: './path/to/image.jpg'
   },
   caption: 'With AI icon!',
   ai: true
}, {
   quoted: message
})
```

#### Ephemeral

> [!NOTE]
> Wrap message into `ephemeralMessage`

```javascript
sock.sendMessage(jid, {
   image: {
      url: './path/to/image.jpg'
   },
   caption: 'Ephemeral',
   ephemeral: true
})
```

#### External Ad Reply

> [!NOTE]
> Add an ad thumbnail to messages (may not be displayed on some WhatsApp versions).

```javascript
sock.sendMessage(jid, {
   text: 'External Ad Reply',
   externalAdReply: {
      title: 'Did you know?',
      body: 'I dont know',
      thumbnail: fs.readFileSync('./path/to/image.jpg'), // --- Must in buffer format
      largeThumbnail: false, // --- Or true for bigger thumbnail
      url: 'https://www.npmjs.com/package/@alindawou/baileys' // --- Optional, used for WhatsApp internal thumbnail caching and direct URL
   }
}, {
   quoted: message
})
```

#### Group Status

> [!NOTE]
> It only works in group chat (`@g.us`)

```javascript
sock.sendMessage(jid, {
   image: {
      url: './path/to/image.jpg'
   },
   caption: 'Group Status!',
   groupStatus: true
})
```

#### Channel Status

> [!NOTE]
> It only works in channels (`@newsletter`) where you are admin, and only where WhatsApp has enabled channel statuses. The status disappears after 24 hours.

```javascript
sock.sendMessage('1231111111111@newsletter', {
   image: {
      url: './path/to/image.jpg'
   },
   caption: 'Channel Status!'
}, {
   newsletterStatus: true
})

// View counts of the channel's statuses
const statuses = await sock.newsletterFetchViews('1231111111111@newsletter', { kind: 'status' })
```

#### Close Friends Status

> [!NOTE]
> `statusAudience` only marks the status (purple ring, list name and emoji). Who receives it is still decided by `statusJidList`.

```javascript
sock.sendMessage('status@broadcast', {
   text: 'Only for my close friends'
}, {
   statusJidList: ['22900000000@s.whatsapp.net'],
   statusAudience: { name: 'Family', emoji: '🏠' } // --- Or {} for "Close friends"
})

// --- Who sees your statuses, and your lists (replaces the whole setting)
const { StatusDistributionMode } = proto.SyncActionValue.StatusPrivacyAction
await sock.updateStatusAudience({
   mode: StatusDistributionMode.CLOSE_FRIENDS,
   customLists: [{ listId: 'close-friends', isSelected: true, userJid: ['22900000000@s.whatsapp.net'] }]
})
// --- A 409 means another device changed it meanwhile: start again from the new settings.update value
```

#### Channel Question

> [!NOTE]
> It only works in channels (`@newsletter`). Followers get a "Reply" button and their answers reach the channel admins privately.

```javascript
sock.sendMessage('1231111111111@newsletter', {
   text: 'Which city should host the next meetup?',
   question: true
})
```

#### Lottie Sticker

> [!NOTE]
> Wrap message into `lottieStickerMessage`

```javascript
sock.sendMessage(jid, {
   sticker: {
      url: './path/to/sticker.webp'
   },
   isLottie: true
})
```

#### Raw

```javascript
sock.sendMessage(jid, {
   extendedTextMessage: {
      text: 'Built manually from scratch using the raw WhatsApp proto structure',
      contextInfo: {
         externalAdReply: {
            title: '@alindawou/baileys',
            thumbnail: fs.readFileSync('./path/to/image.jpg'),
            sourceApp: 'whatsapp',
            showAdAttribution: true,
            mediaType: 1
         }
      }
   },
   raw: true
}, {
   quoted: message
})
```

#### Secure Meta Service Label

```javascript
sock.sendMessage(jid, {
   text: 'Just a label!',
   secureMetaServiceLabel: true
})
```

#### Spoiler

> [!NOTE]
> Wrap message into `spoilerMessage`

```javascript
sock.sendMessage(jid, {
   image: {
      url: './path/to/image.jpg'
   },
   caption: 'Spoiler',
   spoiler: true
})
```

#### View Once

> [!NOTE]
> Wrap message into `viewOnceMessage`

```javascript
sock.sendMessage(jid, {
   image: {
      url: './path/to/image.jpg'
   },
   caption: 'View Once',
   viewOnce: true
})
```

#### View Once V2

> [!NOTE]
> Wrap message into `viewOnceMessageV2`

```javascript
sock.sendMessage(jid, {
   image: {
      url: './path/to/image.jpg'
   },
   caption: 'View Once V2',
   viewOnceV2: true
})
```

#### View Once V2 Extension

> [!NOTE]
> Wrap message into `viewOnceMessageV2Extension`

```javascript
sock.sendMessage(jid, {
   image: {
      url: './path/to/image.jpg'
   },
   caption: 'View Once V2 Extension',
   viewOnceV2Extension: true
})
```

### Modify Messages

#### Delete Messages

```javascript
sock.sendMessage(jid, {
   delete: message.key
})
```

#### Edit Messages

```javascript
// --- Edit plain text
sock.sendMessage(jid, {
   text: 'I mean, nice!',
   edit: message.key
})

// --- Edit media messages caption
sock.sendMessage(jid, {
   caption: 'I mean, here is the image!',
   edit: message.key
})
```

### Additional Contents

#### Find User ID (JID|PN/LID)

> [!NOTE]
> The ID must contain numbers only (no +, (), or -) and must include the country code with WhatsApp ID format.

```javascript
// --- PN (Phone Number)
const phoneNumber = '6281111111111@s.whatsapp.net'

const ids = await sock.findUserId(phoneNumber)

console.log('Got user ID', ':', ids)

// --- LID (Local Identifier)
const lid = '43411111111111@lid'

const ids = await sock.findUserId(lid)

console.log('Got user ID', ':', ids)

// --- Output
// {
//    phoneNumber: '6281111111111@s.whatsapp.net',
//    lid: '43411111111111@lid'
// }
// --- Output when failed
// {
//    phoneNumber: '6281111111111@s.whatsapp.net',
//    lid: undefined
// }
// --- Same output shape regardless of input type
```

#### Request Custom Pairing Code

> [!NOTE]
> The phone number must contain numbers only (no +, (), or -) and must include the country code.

```javascript
const phoneNumber = '6281111111111'
const customPairingCode = 'STARFALL'

await sock.requestPairingCode(phoneNumber, customPairingCode)

console.log('Pairing code', ':', customPairingCode)
```

#### Image Processing

> [!NOTE]
> Automatically use available image processing library: `sharp`, `@napi-rs/image`, or `jimp`

```javascript
import { getImageProcessingLibrary } from '@alindawou/baileys'
import { readFile } from 'fs/promises'

const lib = await getImageProcessingLibrary()

const bufferOrFilePath = './path/to/image.jpg'
const width = 512

let output

// --- If sharp installed
if (lib.sharp?.default) {
   const img = lib.sharp.default(bufferOrFilePath)

   output = await img.resize(width)
      .jpeg({ quality: 80 })
      .toBuffer()
}

// --- If @napi-rs/image installed
else if (lib.image?.Transformer) {
   // --- Must in buffer format
   const inputBuffer = Buffer.isBuffer(bufferOrFilePath)
      ? bufferOrFilePath
      : await readFile(bufferOrFilePath)

   const img = new lib.image.Transformer(inputBuffer)

   output = await img.resize(width, undefined, 0)
      .jpeg(50)
}

// --- If jimp installed
else if (lib.jimp?.Jimp) {
   const img = await lib.jimp.Jimp.read(bufferOrFilePath)

   output = await img
      .resize({ w: width, mode: lib.jimp.ResizeStrategy.BILINEAR })
      .getBuffer('image/jpeg', { quality: 50 })
}

// --- Fallback
else {
   throw new Error('No image processing available')
}

console.log('Process completed!')
console.dir(output, { depth: null })
```

#### Newsletter Management

```javascript
// --- Create a new one
sock.newsletterCreate('@alindawou/baileys', 'Fresh updates weekly')

// --- Get info
const metadata = sock.newsletterMetadata('1231111111111@newsletter')
console.dir(metadata, { depth: null })

// --- Get subscribers count
const subscribers = await sock.newsletterSubscribers('1231111111111@newsletter')
console.dir(subscribers, { depth: null })

// --- Follow and Unfollow
sock.newsletterFollow('1231111111111@newsletter')
sock.newsletterUnfollow('1231111111111@newsletter')

// --- Mute and Unmute
sock.newsletterMute('1231111111111@newsletter')
sock.newsletterUnmute('1231111111111@newsletter')

// --- Demote admin
sock.newsletterDemote('1231111111111@newsletter', '6281111111111@s.whatsapp.net')

// --- Change owner
sock.newsletterChangeOwner('1231111111111@newsletter', '6281111111111@s.whatsapp.net')

// --- Update newsletter
sock.newsletterUpdate('1231111111111@newsletter', { name: '@alindawou/baileys' })

// --- Allowed reactions on posts: 'ALL' (any emoji), 'BASIC' (default set) or 'NONE'
sock.newsletterReactionMode('1231111111111@newsletter', 'BASIC')

// --- Change name
sock.newsletterUpdateName('1231111111111@newsletter', '@alindawou/baileys')

// --- Change description
sock.newsletterUpdateDescription('1231111111111@newsletter', 'Fresh updates weekly')

// --- Change photo
sock.newsletterUpdatePicture('1231111111111@newsletter', {
   url: 'path/to/image.jpg'
})

// --- Remove photo
sock.newsletterRemovePicture('1231111111111@newsletter')

// --- React to a message
sock.newsletterReactMessage('1231111111111@newsletter', '100', '\u{1F49B}') // the reaction must be an emoji

// --- Get admin count
const count = await sock.newsletterAdminCount('1231111111111@newsletter')

// --- Get all subscribed newsletters
const newsletters = await sock.newsletterSubscribed()
console.dir(newsletters, { depth: null })

// --- Fetch newsletter messages
const messages = sock.newsletterFetchMessages('jid', '1231111111111@newsletter', 50, 0, 0)
console.dir(messages, { depth: null }) // each post also carries `views` when WhatsApp sends it

// --- View counts of the latest posts or statuses (admins only)
const posts = await sock.newsletterFetchViews('1231111111111@newsletter', { kind: 'post', count: 20 })
const statuses = await sock.newsletterFetchViews('1231111111111@newsletter', { kind: 'status' })
// [{ serverId, id, timestamp, views, text }]

// --- Delete newsletter
sock.newsletterDelete('1231111111111@newsletter')
```

#### Group Management

```javascript
// --- Create a new one and add participants using their JIDs
const group = sock.groupCreate('@alindawou/baileys', ['628123456789@s.whatsapp.net'])
console.dir(group, { depth: null })

// --- Get info
const metadata = await sock.groupMetadata(jid)
console.dir(metadata, { depth: null })

// --- Get group invite code
const inviteCode = await sock.groupInviteCode(jid)
console.dir(inviteCode, { depth: null })


// --- Revoke invite link
sock.groupRevokeInvite(jid)

// --- Accept group invite
sock.groupAcceptInvite(inviteCode)

// --- Leave group
sock.groupLeave(jid)

// --- Add participants
sock.groupParticipantsUpdate(jid, ['628123456789@s.whatsapp.net'], 'add')

// --- Remove participants
sock.groupParticipantsUpdate(jid, ['628123456789@s.whatsapp.net'], 'remove')

// --- Promote to admin
sock.groupParticipantsUpdate(jid, ['628123456789@s.whatsapp.net'], 'promote')

// --- Demote from admin
sock.groupParticipantsUpdate(jid, ['628123456789@s.whatsapp.net'], 'demote')

// --- Accept join requests
sock.groupRequestParticipantsUpdate(jid, ['628123456789@s.whatsapp.net'], 'approve')

// --- Change name
sock.groupUpdateSubject(jid, '@alindawou/baileys')

// --- Change description
sock.groupUpdateDescription(jid, 'Updated description')

// --- Change photo
sock.updateProfilePicture(jid, {
   url: 'path/to/image.jpg'
})

// --- Remove photo
sock.removeProfilePicture(jid)

// --- Set group as admin only for chatting
sock.groupSettingUpdate(jid, 'announcement')

// --- Set group as open to all for chatting
sock.groupSettingUpdate(jid, 'not_announcement')

// --- Set admin only can edit group info
sock.groupSettingUpdate(jid, 'locked')

// --- Set all participants can edit group info
sock.groupSettingUpdate(jid, 'unlocked')

// --- Set admin only can add participants
sock.groupMemberAddMode(jid, 'admin_add')

// --- Set all participants can add participants
sock.groupMemberAddMode(jid, 'all_member_add')

// --- Enable or disable temporary messages with seconds format
sock.groupToggleEphemeral(jid, 86400)

// --- Disable temporary messages
sock.groupToggleEphemeral(jid, 0)

// --- Enable or disable membership approval mode
sock.groupJoinApprovalMode(jid, 'on')
sock.groupJoinApprovalMode(jid, 'off')

// --- Get all groups metadata
const groups = await sock.groupFetchAllParticipating()
console.dir(groups, { depth: null })

// --- Get pending join requests
const requests = await sock.groupRequestParticipantsList(jid)
console.dir(requests, { depth: null })

// --- Get group info from link
const group = await sock.groupGetInviteInfo('ABC123456789')
console.log('Got group info from invite code', ':', group)

// --- Update bot member label
sock.updateMemberLabel(jid, '@alindawou/baileys')

// --- Same, with the "Admin" badge next to your name (if you are an admin; leaving it out turns it off)
sock.updateMemberLabel(jid, '@alindawou/baileys', { showAdminBadge: true })
```

#### Community Management

```javascript
// --- Create a new one and add description
const community = await sock.communityCreate('@alindawou/baileys', 'Fresh updates weekly')
console.dir(community, { depth: null })

// --- Create a subgroup for community and add participants using their JIDs
const group = await sock.communityCreateGroup('Announcements', ['628123456789@s.whatsapp.net'], communityJid)

// --- Link an existing group
sock.communityLinkGroup(groupJid, communityJid)

// --- Unlink an existing group
sock.communityUnlinkGroup(groupJid, communityJid)

// --- Get info
const metadata = await sock.communityMetadata(jid)
console.dir(metadata, { depth: null })

// --- Get community invite code
const inviteCode = await sock.communityInviteCode(jid)
console.dir(inviteCode, { depth: null })

// --- Revoke invite link
sock.communityRevokeInvite(jid)

// --- Accept community invite
sock.communityAcceptInvite(inviteCode)

// --- Leave community
sock.communityLeave(jid)

// --- Accept join requests
sock.communityRequestParticipantsUpdate(jid, ['628123456789@s.whatsapp.net'], 'approve')

// --- Change name
sock.communityUpdateSubject(jid, '@alindawou/baileys')

// --- Change description
sock.communityUpdateDescription(jid, 'Updated description')

// --- Set community as admin only for chatting
sock.communitySettingUpdate(jid, 'announcement')

// --- Set community as open to all for chatting
sock.communitySettingUpdate(jid, 'not_announcement')

// --- Set admin only can edit community info
sock.communitySettingUpdate(jid, 'locked')

// --- Set all participants can edit community info
sock.communitySettingUpdate(jid, 'unlocked')

// --- Set admin only can add participants
sock.communityMemberAddMode(jid, 'admin_add')

// --- Set all participants can add participants
sock.communityMemberAddMode(jid, 'all_member_add')

// --- Enable or disable temporary messages with seconds format
sock.communityToggleEphemeral(jid, 86400)

// --- Disable temporary messages
sock.communityToggleEphemeral(jid, 0)

// --- Enable or disable membership approval mode
sock.communityJoinApprovalMode(jid, 'on')
sock.communityJoinApprovalMode(jid, 'off')

// --- Get all communities metadata
const communities = await sock.communityFetchAllParticipating()
console.dir(communities, { depth: null })

// --- Get all community linked groups
const linked = await sock.communityFetchLinkedGroups(jid)
console.dir(linked, { depth: null })

// --- Get pending join requests
const requests = await sock.communityRequestParticipantsList(jid)
console.dir(requests, { depth: null })

// --- Get community info from link
const community = await sock.communityGetInviteInfo('ABC123456789')
console.log('Got community info from invite code', ':', community)
```

#### Profile Management

```javascript
// --- Get user profile picture
const url = await sock.profilePictureUrl(jid, 'image')
console.log('Got user profile url', url)

// --- Update profile picture
sock.updateProfilePicture(jid, buffer)
sock.updateProfilePicture(jid, { url })

// --- Remove profile picture
sock.removeProfilePicture(jid)

// --- Update profile name
sock.updateProfileName('My Name')

// --- Update profile status
sock.updateProfileStatus('Available')

// --- Presence
sock.sendPresenceUpdate('available', jid)
sock.presenceSubscribe(jid)

// --- Read receipts
sock.readMessages([message.key])
sock.sendReceipt(jid, participant, [messageId], 'read')

// --- Block user
sock.updateBlockStatus(jid, 'block')

// --- Unblock user
sock.updateBlockStatus(jid, 'unblock')

// --- Fetch blocklist
const blocked = await sock.fetchBlocklist()
console.dir(blocked, { depth: null })

// --- Modify chats
sock.chatModify({
   archive: true,
   lastMessageOrig: message,
   lastMessage: message
}, jid)

// --- Star messages
sock.star(jid, [{ id: messageId, fromMe: true }], true)

// --- Contact
sock.addOrEditContact(jid, { displayName: 'Starseed' })
sock.removeContact(jid)

// --- Label
sock.addChatLabel(jid, labelId)
sock.removeChatLabel(jid, labelId)
sock.addMessageLabel(jid, messageId, labelId)

// --- App state sync
sock.resyncAppState(['regular', 'critical_block'], true)

// --- Get business profile
const profile = await sock.getBusinessProfile(jid)
console.dir(profile, { depth: null })
```

#### Business Management

```javascript
// --- Create a new product
const product = await sock.productCreate({
   name: 'Starseed (Premium)',
   description: 'Get a full version of Starseed!',
   price: 100000,
   currency: 'XOF',
   originCountryCode: 'ID',
   images: [
      bufferImage,
      {
         url: './path/to/image.jpg'
      }
   ]
})
console.dir(product, { depth: null })

// --- Update product
await sock.productUpdate(productId, {
   name: 'Starseed (Premium)',
   description: 'Get a full version of Starseed with more features!',
   price: 75000,
   currency: 'XOF',
   images: [
      {
         url: './path/to/image.jpg'
      }
   ]
})

// --- Delete product
sock.productDelete([productId])

// --- Get catalog info
const { products, nextPageCursor } = await sock.getCatalog({
  jid: '628123456789@s.whatsapp.net',
  limit: 10
})

// --- Get collections
const collections = await sock.getCollections('628123456789@s.whatsapp.net', 10)
console.dir(collections, { depth: null })

// --- Get order info
const order = await sock.getOrderDetails(orderId, tokenBase64)
console.dir(order, { depth: null })

// --- Update business profile
await sock.updateBusinessProfile({
   address: 'Jakarta, Indonesia',
   description: 'Official Starseed Store',
   websites: ['https://www.npmjs.com/package/@alindawou/baileys'],
   email: 'more-more@gmail.com',
   hours: {
      timezone: 'Asia/Jakarta',
      days: [{ day: 'mon', mode: 'open_24h' }]
   }
})

// --- Update cover
sock.updateCoverPhoto({
   url: './path/to/image.jpg'
})

// --- Remove cover
sock.removeCoverPhoto(coverId)

// --- Update quick replies
sock.addOrEditQuickReply({
  shortcut: 'hello',
  message: 'Hello from business account',
})

// --- Remove quick reply
sock.removeQuickReply(timestamp)
```

#### Privacy Management

```javascript
// --- Update last seen privacy
sock.updateLastSeenPrivacy('all')
sock.updateLastSeenPrivacy('contacts')
sock.updateLastSeenPrivacy('contact_blacklist')
sock.updateLastSeenPrivacy('nobody')

// --- Update online privacy
sock.updateOnlinePrivacy('all')
sock.updateOnlinePrivacy('match_last_seen')

// --- Update profile picture privacy
sock.updateProfilePicturePrivacy('contacts')

// --- Update status privacy
sock.updateStatusPrivacy('contacts')

// --- Update read receipts privacy
sock.updateReadReceiptsPrivacy('all')
sock.updateReadReceiptsPrivacy('none')

// --- Update groups add privacy
sock.updateGroupsAddPrivacy('all')
sock.updateGroupsAddPrivacy('contacts')

// --- Update messages privacy
sock.updateMessagesPrivacy('all')
sock.updateMessagesPrivacy('contacts')
sock.updateMessagesPrivacy('nobody')

// --- Update call privacy
sock.updateCallPrivacy('everyone')

// --- Update default disappearing mode
sock.updateDefaultDisappearingMode(86400)

// --- Update link previews privacy
sock.updateDisableLinkPreviewsPrivacy(true)
```

#### Events

```javascript
sock.ev.on('connection.update', (update) => {})
sock.ev.on('creds.update', (update) => {})
sock.ev.on('messaging-history.set', (update) => {})
sock.ev.on('messaging-history.status', (update) => {})
sock.ev.on('chats.upsert', (update) => {})
sock.ev.on('chats.update', (update) => {})
sock.ev.on('chats.delete', (update) => {})
sock.ev.on('chats.lock', (update) => {})
sock.ev.on('lid-mapping.update', (update) => {})
sock.ev.on('presence.update', (update) => {})
sock.ev.on('contacts.upsert', (update) => {})
sock.ev.on('contacts.update', (update) => {})
sock.ev.on('messages.delete', (update) => {})
sock.ev.on('messages.update', (update) => {})
sock.ev.on('messages.media-update', (update) => {})
sock.ev.on('messages.upsert', (update) => {})
sock.ev.on('messages.reaction', (update) => {})
sock.ev.on('message-receipt.update', (update) => {})
sock.ev.on('groups.upsert', (update) => {})
sock.ev.on('groups.update', (update) => {})
sock.ev.on('group-participants.update', (update) => {})
sock.ev.on('group.join-request', (update) => {})
sock.ev.on('group.member-tag.update', (update) => {})
sock.ev.on('chat-theme.update', (update) => {})
sock.ev.on('blocklist.set', (update) => {})
sock.ev.on('blocklist.update', (update) => {})
sock.ev.on('call', (update) => {})
sock.ev.on('labels.edit', (update) => {})
sock.ev.on('labels.association', (update) => {})
sock.ev.on('newsletter.reaction', (update) => {})
sock.ev.on('newsletter.view', (update) => {})
sock.ev.on('newsletter-participants.update', (update) => {})
sock.ev.on('newsletter-settings.update', (update) => {})
sock.ev.on('settings.update', (update) => {})
```

### Who Uses This?

Using this library in a project, a bot or a company? Tell us: it shows what matters when we fix bugs and choose features. This package has no telemetry, so this list is the only way we know.

Open a pull request that adds a line below. Never include a phone number, a session file or a token.

| Project | What it does |
|---|---|
| *Yours here* | |

### Fork Base

This fork is based on [`@itsliaaa/baileys`](https://github.com/itsliaaa/baileys) by Lia Wynn, itself based on [Baileys](https://github.com/WhiskeySockets/Baileys) by WhiskeySockets. Fixes and features from Baileys are still ported here by hand: see [UPSTREAM_SYNC.md](UPSTREAM_SYNC.md).

### Credits

- [Lia Wynn (itsliaaa)](https://github.com/itsliaaa), author of [`@itsliaaa/baileys`](https://github.com/itsliaaa/baileys), on which this fork is built (interactive messages, albums, sticker packs, SQLite auth state and much more). See [NOTICE.md](NOTICE.md).
- The maintainers and contributors of [Baileys](https://github.com/WhiskeySockets/Baileys), including [purpshell](https://github.com/purpshell), [jlucaso1](https://github.com/jlucaso1) and [adiwajshing](https://github.com/adiwajshing).

Enhanced and maintained by [alindawou](https://github.com/alindawou).

Maintainer: [Block67](https://github.com/Block67).

### Disclaimer

This project is not affiliated with, endorsed by or connected to WhatsApp or Meta. "WhatsApp" is a trademark of its owners. Use it in line with [WhatsApp's Terms of Service](https://www.whatsapp.com/legal/terms-of-service): do not use it for spam, bulk messaging or stalkerware. Accounts that break those terms can be banned; read [ANTI-BAN.md](ANTI-BAN.md). The software is provided as is, under the [MIT license](LICENSE).