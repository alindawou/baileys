import assert from 'node:assert/strict'
import { test } from 'node:test'
import { prepareWAMessageMedia } from '../lib/Utils/messages.js'

const upload = async () => ({ mediaUrl: 'https://example.invalid/media', directPath: '/media' })

// These bytes identify the format but can't be decoded, so the thumbnail fails
// whether or not an image library (sharp, @napi-rs/image, jimp) is installed.
const PNG = Buffer.concat([Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex'), Buffer.alloc(64)])

test('an image whose thumbnail fails still carries its mimetype', async () => {
   const { imageMessage } = await prepareWAMessageMedia({ image: PNG }, { upload })
   assert.equal(imageMessage.mimetype, 'image/png')
   assert.ok(!imageMessage.jpegThumbnail?.length)
})

test('an explicit mimetype is kept when the thumbnail fails', async () => {
   const { imageMessage } = await prepareWAMessageMedia({ image: PNG, mimetype: 'image/webp' }, { upload })
   assert.equal(imageMessage.mimetype, 'image/webp')
})
