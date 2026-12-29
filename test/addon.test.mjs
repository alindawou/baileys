// What this library expects from @itsliaaa/starforge: run on every update of that dependency
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const ROOT = new URL('..', import.meta.url).pathname.replace(/\/$/, '')
const { createCache, createMutex, createQueue, createZip, detectFileType } = await import(`${ROOT}/lib/Addon/index.js`)
const { makeWASocket, initAuthCreds } = await import(`${ROOT}/lib/index.js`)

const wait = ms => new Promise(resolve => setTimeout(resolve, ms))
const silent = { level: 'silent', child: () => silent, trace() {}, debug() {}, info() {}, warn() {}, error() {} }

test('printQRInTerminal prints the QR and emits it with ascii and getPngBuffer', async t => {
    // a WebSocket server that accepts the connection and never answers
    const sockets = new Set()
    const server = createServer().on('upgrade', (req, socket) => {
        sockets.add(socket)
        socket.on('error', () => {})
        const accept = createHash('sha1').update(req.headers['sec-websocket-key'] + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')
        socket.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${accept}\r\n\r\n`)
    })
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
    const printed = []
    t.mock.method(console, 'log', line => printed.push(line))
    const sock = makeWASocket({
        logger: silent,
        printQRInTerminal: true,
        waWebSocketUrl: `ws://127.0.0.1:${server.address().port}`,
        auth: { creds: initAuthCreds(), keys: { get: async () => ({}), set: async () => {} } }
    })
    t.after(async () => {
        // this server never answers a close frame: cut the connection first, or end() waits for it
        sockets.forEach(socket => socket.destroy())
        await sock.end(undefined)
        server.close()
    })
    const update = new Promise((resolve, reject) => {
        sock.ev.on('connection.update', u => {
            if (u.qr) resolve(u)
            if (u.connection === 'close') reject(u.lastDisconnect?.error ?? new Error('closed'))
        })
    })
    while (!sock.ws.isOpen) await wait(5)
    sock.ws.emit('CB:iq,type:set,pair-device', {
        tag: 'iq',
        attrs: { id: '1', type: 'set' },
        content: [{ tag: 'pair-device', attrs: {}, content: [{ tag: 'ref', attrs: {}, content: Buffer.from('2@ref') }] }]
    })
    const { qr, ascii, getPngBuffer } = await update
    assert.match(qr, /2@ref/)
    assert.match(ascii, /[█▀▄]/)
    assert.ok(printed.includes(ascii))
    assert.equal((await getPngBuffer()).subarray(1, 4).toString(), 'PNG')
})

test('cache: values, null, deletion, flush, ttl in seconds, max with dispose', async () => {
    const cache = createCache({ ttl: 1 })
    const session = { key: Buffer.from([1]) }
    cache.set('a', session)
    cache.set('none', null)
    assert.equal(await cache.get('a'), session)
    assert.equal(await cache.get('none'), null)
    assert.equal(await cache.get('missing'), undefined)
    await cache.del('a')
    assert.equal(await cache.get('a'), undefined)
    cache.set('b', 1)
    await cache.flushAll()
    assert.equal(await cache.get('b'), undefined)
    cache.set('c', 1)
    await wait(300)
    assert.equal(await cache.get('c'), 1)
    await wait(1000)
    assert.equal(await cache.get('c'), undefined)

    const disposed = []
    const bounded = createCache({ max: 2, ttl: 60, dispose: (value, key) => disposed.push([key, value]) })
    bounded.set('a', 1)
    bounded.set('b', 2)
    bounded.set('c', 3)
    assert.equal(await bounded.get('a'), undefined)
    assert.equal(await bounded.get('c'), 3)
    assert.deepEqual(disposed, [['a', 1]])
})

for (const [name, make] of [
    ['mutex', () => { const mutex = createMutex(); return { run: task => mutex.runExclusive(task), mutex } }],
    ['queue of 1', () => { const queue = createQueue(1); return { run: task => queue.add(task) } }]
]) {
    test(`${name}: one task at a time, in order, and usable after an error`, async () => {
        const { run, mutex } = make()
        let active = 0
        const order = []
        const tasks = [1, 2, 3].map(i => run(async () => {
            assert.equal(++active, 1)
            await wait(5)
            order.push(i)
            active--
            return i
        }))
        if (mutex) assert.equal(mutex.isLocked(), true)
        assert.deepEqual(await Promise.all(tasks), [1, 2, 3])
        assert.deepEqual(order, [1, 2, 3])
        await assert.rejects(run(async () => { throw new Error('boom') }), /boom/)
        if (mutex) assert.equal(mutex.isLocked(), false)
        assert.equal(await run(async () => 'ok'), 'ok')
    })
}

test('zip and file type detection', async t => {
    const zip = await createZip([{ name: 'a.webp', data: Buffer.from('hello') }, { name: 'b.webp', data: Buffer.alloc(5000, 7) }])
    assert.ok(Buffer.isBuffer(zip))
    // end of central directory: number of entries
    assert.equal(zip.readUInt16LE(zip.lastIndexOf(Buffer.from('PK\x05\x06')) + 10), 2)

    const dir = await mkdtemp(join(tmpdir(), 'baileys-addon-'))
    t.after(() => rm(dir, { recursive: true, force: true }))
    const samples = {
        'image/jpeg': 'ffd8ffe000104a46494600010100000100010000',
        'image/png': '89504e470d0a1a0a0000000d49484452000000010000000108020000009077',
        'image/webp': '5249464624000000574542505650382018000000300100',
        'video/mp4': '000000206674797069736f6d0000020069736f6d69736f3261766331',
        'application/pdf': '255044462d312e370a'
    }
    for (const [mime, hex] of Object.entries(samples)) {
        const file = join(dir, 'sample')
        await writeFile(file, Buffer.from(hex, 'hex'))
        assert.equal((await detectFileType(file)).mime, mime)
    }
})
