// Group and community fixes ported from WhiskeySockets/Baileys (975322ade4, a7d567ad73)
import { test } from 'node:test'
import assert from 'node:assert/strict'

const ROOT = new URL('..', import.meta.url).pathname.replace(/\/$/, '')
const groups = await import(`${ROOT}/lib/Socket/groups.js`)
const communities = await import(`${ROOT}/lib/Socket/communities.js`)
const { WAMessageAddressingMode } = await import(`${ROOT}/lib/Types/index.js`)

test('large groups are asked for again in batches of at most 50k participants', () => {
    const batches = groups.batchBySize([
        { jid: 'a@g.us', size: 30000 }, { jid: 'b@g.us', size: 15000 }, { jid: 'c@g.us', size: 10000 }, { jid: 'd@g.us', size: 80000 }
    ], 50000)
    assert.deepEqual(batches, [['a@g.us', 'b@g.us'], ['c@g.us'], ['d@g.us']])
    assert.deepEqual(groups.batchBySize([], 50000), [])
})

test('group metadata without times keeps them undefined instead of NaN', () => {
    const meta = groups.extractGroupMetadata({ tag: 'result', attrs: {}, content: [{ tag: 'group', attrs: { id: '123', subject: 'Test' }, content: [] }] })
    assert.equal(meta.id, '123@g.us')
    assert.equal(meta.creation, undefined)
    assert.equal(meta.subjectTime, undefined)
})

test('community metadata reads the announcement group, participant numbers and addressing mode', () => {
    const meta = communities.extractCommunityMetadata({ tag: 'result', attrs: {}, content: [{
        tag: 'community', attrs: { id: '999', subject: 'Commu', addressing_mode: 'lid' }, content: [
            { tag: 'default_sub_group', attrs: {} },
            { tag: 'participant', attrs: { jid: '111@lid', phone_number: '22900000000@s.whatsapp.net', type: 'admin' } }
        ]
    }] })
    assert.equal(meta.isCommunityAnnounce, true)
    assert.equal(meta.addressingMode, WAMessageAddressingMode.LID)
    assert.equal(meta.participants[0].phoneNumber, '22900000000@s.whatsapp.net')
    assert.equal(meta.participants[0].admin, 'admin')
})

// WhatsApp answers community queries with <group> nodes (observed 2026-12-25)
const communityGroupNode = (extra = []) => ({
    tag: 'group', attrs: { id: '120363430442004486', subject: 'Commu', size: '3', creation: '1798195790', addressing_mode: 'lid' }, content: [
        { tag: 'description', attrs: { id: 'D1' }, content: [{ tag: 'body', attrs: {}, content: Buffer.from('Ma description') }] },
        { tag: 'parent', attrs: { default_membership_approval_mode: 'request_required' } },
        ...extra
    ]
})

test('community metadata reads the <group> node WhatsApp sends', () => {
    const meta = communities.extractCommunityMetadata({ tag: 'iq', attrs: {}, content: [communityGroupNode()] })
    assert.equal(meta.id, '120363430442004486@g.us')
    assert.equal(meta.subject, 'Commu')
    assert.equal(meta.desc, 'Ma description')
    assert.equal(meta.descId, 'D1')
    assert.equal(meta.isCommunity, true)
    assert.equal(meta.size, 3)
})

test('the participating list keeps only the communities', () => {
    const plainGroup = { tag: 'group', attrs: { id: '120363413879122196', subject: 'Groupe' }, content: [] }
    const nodes = communities.communityNodes({ tag: 'iq', attrs: {}, content: [{ tag: 'groups', attrs: {}, content: [plainGroup, communityGroupNode()] }] })
    assert.deepEqual(nodes.map(n => n.attrs.subject), ['Commu'])
    const older = communities.communityNodes({ tag: 'iq', attrs: {}, content: [{ tag: 'communities', attrs: {}, content: [{ tag: 'community', attrs: { id: '1' } }] }] })
    assert.equal(older.length, 1)
})

test('a reply without any community says so', () => {
    assert.throws(() => communities.extractCommunityMetadata({ tag: 'iq', attrs: {}, content: [] }), /No community/)
})
