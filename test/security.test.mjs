// Hostile input: ids named after Object.prototype members, look-alike WhatsApp URLs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const ROOT = new URL('..', import.meta.url).pathname.replace(/\/$/, '')
const { makeEventBuffer } = await import(`${ROOT}/lib/Utils/event-buffer.js`)
const { addTransactionCapability } = await import(`${ROOT}/lib/Utils/auth-utils.js`)
const { uploadingNecessaryImages } = await import(`${ROOT}/lib/Utils/business.js`)
const { encodeBase64EncodedStringForUpload } = await import(`${ROOT}/lib/Utils/messages-media.js`)

const silent = { level: 'silent', child: () => silent, trace() {}, debug() {}, info() {}, warn() {}, error() {} }

for (const id of ['__proto__', 'constructor']) {
    test(`event buffer: an id "${id}" is buffered like any other and pollutes nothing`, () => {
        const ev = makeEventBuffer(silent)
        const received = {}
        ev.process(events => Object.assign(received, events))
        ev.buffer()
        ev.emit('contacts.update', [{ id, polluted: 'contact' }])
        ev.emit('chats.update', [{ id, polluted: 'chat' }])
        ev.emit('groups.update', [{ id, polluted: 'group' }])
        ev.flush()
        const polluted = [{}.polluted, Object.polluted]
        delete Object.prototype.polluted
        delete Object.polluted
        assert.deepEqual(polluted, [undefined, undefined])
        assert.equal(received['contacts.update']?.[0]?.polluted, 'contact')
        assert.equal(received['chats.update']?.[0]?.polluted, 'chat')
        assert.equal(received['groups.update']?.[0]?.polluted, 'group')
    })
}

test('key store transaction: an id named like an Object.prototype member is read from the store', async () => {
    const asked = []
    const store = {
        get: async (type, ids) => { asked.push(...ids); return Object.fromEntries(ids.map(id => [id, `key of ${id}`])) },
        set: async () => {}
    }
    const keys = addTransactionCapability(store, silent, { maxCommitRetries: 1, delayBetweenTriesMs: 1 })
    const result = await keys.transaction(() => keys.get('session', ['constructor', 'a']), 'test')
    assert.deepEqual(asked, ['constructor', 'a'])
    assert.equal(result.constructor, 'key of constructor')
})

test('product images: only a real whatsapp.net host counts as already uploaded', async t => {
    const dir = await mkdtemp(join(tmpdir(), 'baileys-images-'))
    t.after(() => rm(dir, { recursive: true, force: true }))
    const lookalike = join(dir, 'photo.whatsapp.net.jpg')
    await writeFile(lookalike, 'image')
    let uploads = 0
    const upload = async () => { uploads++; return { directPath: '/v/uploaded' } }

    const hosted = 'https://media-cdg4-1.cdn.whatsapp.net/v/t45.5328-4/1.jpg?x=1'
    assert.deepEqual(await uploadingNecessaryImages([{ url: hosted }, { url: new URL(hosted) }], upload), [{ url: hosted }, { url: hosted }])
    assert.equal(uploads, 0)

    const [image] = await uploadingNecessaryImages([{ url: lookalike }], upload)
    assert.equal(uploads, 1)
    assert.match(image.url, /\/v\/uploaded$/)
})

test('upload token: url-safe base64 without padding', () => {
    for (const size of [30, 31, 32]) {
        const bytes = Buffer.alloc(size, 0xfb)
        assert.equal(encodeBase64EncodedStringForUpload(bytes.toString('base64')), bytes.toString('base64url'))
    }
})
