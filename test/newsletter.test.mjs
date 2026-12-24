// Channel (newsletter) helpers ported from the SendZap microservice
import { test } from 'node:test'
import assert from 'node:assert/strict'

const ROOT = new URL('..', import.meta.url).pathname.replace(/\/$/, '')
const nl = await import(`${ROOT}/lib/Socket/newsletter.js`)
const lib = await import(`${ROOT}/lib/index.js`)
const { proto } = await import(`${ROOT}/WAProto/index.js`)

test('newsletterCreate reads the channel from the new xwa2_notify_newsletter_on_join key', () => {
    const created = { id: '120363000000000000@newsletter', thread_metadata: { name: { text: 'Mougni' }, description: { text: 'Badges' }, invite: 'abc', subscribers_count: '0', creation_time: '1766500000' }, viewer_metadata: { mute: 'OFF' } }
    assert.equal(nl.pickNewsletterCreateResult({ xwa2_newsletter_create: null, xwa2_notify_newsletter_on_join: created }), created)
    assert.equal(nl.pickNewsletterCreateResult({ xwa2_newsletter_create: created }), created)
    assert.equal(nl.pickNewsletterCreateResult({}), null)
    const parsed = nl.parseNewsletterCreateResponse(created)
    assert.equal(parsed.id, created.id)
    assert.equal(parsed.name, 'Mougni')
    assert.equal(parsed.description, 'Badges')
    assert.equal(parsed.invite, 'abc')
    assert.equal(parsed.subscribers, 0)
    assert.equal(parsed.mute_state, 'OFF')
})

test('newsletterCreate falls back to the requested name when the reply has no thread metadata', () => {
    const parsed = nl.parseNewsletterCreateResponse({ id: '1@newsletter' }, { name: 'Mougni', description: 'Badges' })
    assert.equal(parsed.name, 'Mougni')
    assert.equal(parsed.description, 'Badges')
    assert.equal(parsed.invite, null)
    assert.equal(parsed.subscribers, undefined)
})


test('view counts are read from <views_count> on posts and on nested statuses', () => {
    const plaintext = (text) => ({ tag: 'plaintext', attrs: {}, content: proto.Message.encode({ conversation: text }).finish() })
    const messages = { tag: 'messages', attrs: {}, content: [
        { tag: 'message', attrs: { server_id: '101', id: 'A', t: '1766500000' }, content: [plaintext('Bonjour'), { tag: 'views_count', attrs: { count: '42' } }] },
        { tag: 'message', attrs: { server_id: '102' }, content: [] }
    ] }
    assert.deepEqual(nl.parseNewsletterViewItems(messages), [
        { serverId: 101, id: 'A', timestamp: 1766500000, views: 42, text: 'Bonjour' },
        { serverId: 102, id: null, timestamp: null, views: null, text: null }
    ])
    const statuses = { tag: 'statuses', attrs: {}, content: [{ tag: 'status_list', attrs: {}, content: [
        { tag: 'status', attrs: { server_id: '7' }, content: [{ tag: 'views_count', attrs: { count: '5' } }] }
    ] }] }
    assert.equal(nl.parseNewsletterViewItems(statuses)[0].views, 5)
    assert.deepEqual(nl.parseNewsletterViewItems(undefined), [])
})


test('a channel question wraps the text in questionMessage with isQuestion on the text', async () => {
    const msg = await lib.generateWAMessageContent({ text: 'Quelle ville ?', question: true, linkPreview: false }, { logger: undefined })
    const text = msg.questionMessage?.message?.extendedTextMessage
    assert.equal(text?.text, 'Quelle ville ?')
    assert.equal(text?.contextInfo?.isQuestion, true)
    assert.equal(lib.normalizeMessageContent(msg).extendedTextMessage?.text, 'Quelle ville ?')
    assert.equal(msg.messageContextInfo?.messageSecret, undefined)
    await assert.rejects(
        lib.generateWAMessageContent({ location: { degreesLatitude: 6.37, degreesLongitude: 2.39 }, question: true }, { logger: undefined }),
        /Only text messages/
    )
})

test('channel reaction modes are the three WhatsApp offers', () => {
    assert.deepEqual(nl.NEWSLETTER_REACTION_MODES, ['ALL', 'BASIC', 'NONE'])
})

test('a channel invite builds the "Follow channel" card', async () => {
    const msg = await lib.generateWAMessageContent({ channelInvite: { jid: '1@newsletter', name: 'Mougni', caption: 'Suivez-nous', thumbnail: Buffer.from([1, 2]) } }, { logger: undefined })
    const card = msg.newsletterFollowerInviteMessageV2
    assert.equal(card.newsletterJid, '1@newsletter')
    assert.equal(card.newsletterName, 'Mougni')
    assert.equal(card.caption, 'Suivez-nous')
    assert.equal(Buffer.from(card.jpegThumbnail).length, 2)
    await assert.rejects(lib.generateWAMessageContent({ channelInvite: { jid: '1@g.us' } }, { logger: undefined }), /newsletter jid/)
})

test('view items read the text of a channel question', () => {
    const question = { questionMessage: { message: { extendedTextMessage: { text: 'Quelle ville ?', contextInfo: { isQuestion: true } } } } }
    const node = { tag: 'messages', attrs: {}, content: [
        { tag: 'message', attrs: { server_id: '5' }, content: [{ tag: 'plaintext', attrs: {}, content: proto.Message.encode(question).finish() }] }
    ] }
    assert.equal(nl.parseNewsletterViewItems(node)[0].text, 'Quelle ville ?')
})

const recv = await import(`${ROOT}/lib/Socket/messages-recv.js`)

test('direct channel notifications are recognised, settings become newsletter-settings.update', () => {
    const settings = { reaction_codes: { blocked_codes: null, enabled_ts_sec: null, value: 'BASIC' } }
    assert.deepEqual(recv.readDirectNewsletterNotification({ data: { xwa2_notify_newsletter_on_metadata_update: { id: '1@newsletter', thread_metadata: { settings } } } }),
        { kind: 'metadata_update', id: '1@newsletter', settingsUpdate: { id: '1@newsletter', update: settings } })
    assert.deepEqual(recv.readDirectNewsletterNotification({ data: { xwa2_notify_newsletter_on_join: { id: '1@newsletter' } } }), { kind: 'join', id: '1@newsletter' })
    assert.equal(recv.readDirectNewsletterNotification({ operation: 'NotificationNewsletterUpdate', updates: [] }), null)
})
