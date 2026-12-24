// Features and fixes ported from WhiskeySockets/Baileys
import { test } from 'node:test'
import assert from 'node:assert/strict'

const ROOT = new URL('..', import.meta.url).pathname.replace(/\/$/, '')
const lib = await import(`${ROOT}/lib/index.js`)

const quiet = { warn() {}, info() {}, debug() {}, trace() {}, error() {}, child() { return quiet } }

test('a group invite is built even when the group picture cannot be fetched', async () => {
    const warnings = []
    const logger = { ...quiet, warn: (obj, msg) => warnings.push(msg) }
    const msg = await lib.generateWAMessageContent(
        { groupInvite: { inviteCode: 'ABC', inviteExpiration: 0, text: 'Rejoins-nous', jid: '1@g.us', subject: 'Test' } },
        { logger, getProfilePicUrl: async () => { throw new Error('item-not-found') } })
    assert.equal(msg.groupInviteMessage.groupName, 'Test')
    assert.equal(msg.groupInviteMessage.inviteCode, 'ABC')
    assert.equal(warnings[0], 'failed to fetch group invite thumbnail')
})

test('a group invite takes the thumbnail it is given and its group type', async () => {
    let asked = false
    const msg = await lib.generateWAMessageContent(
        { groupInvite: { inviteCode: 'ABC', text: '', jid: '1@g.us', subject: 'C', jpegThumbnail: Buffer.from([1, 2, 3]).toString('base64'), groupType: 1 } },
        { logger: quiet, getProfilePicUrl: async () => { asked = true } })
    assert.equal(Buffer.from(msg.groupInviteMessage.jpegThumbnail).length, 3)
    assert.equal(msg.groupInviteMessage.groupType, 1)
    assert.equal(asked, false)
})
