// Channel (newsletter) helpers ported from the SendZap microservice
import { test } from 'node:test'
import assert from 'node:assert/strict'

const ROOT = new URL('..', import.meta.url).pathname.replace(/\/$/, '')
const nl = await import(`${ROOT}/lib/Socket/newsletter.js`)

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
