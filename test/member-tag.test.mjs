// Member tag admin badge, ported from WhiskeySockets/Baileys 2eb98d79fa
import { test } from 'node:test'
import assert from 'node:assert/strict'

const ROOT = new URL('..', import.meta.url).pathname.replace(/\/$/, '')
const { default: processMessage } = await import(`${ROOT}/lib/Utils/process-message.js`)
const { proto } = await import(`${ROOT}/WAProto/index.js`)

const tagMessage = (memberLabel) => ({
    key: { remoteJid: '1@g.us', participant: '2@lid', fromMe: false, id: 'X' },
    messageTimestamp: 1766500000,
    message: { protocolMessage: { type: proto.Message.ProtocolMessage.Type.GROUP_MEMBER_LABEL_CHANGE, memberLabel } }
})

const run = async (msg) => {
    const events = []
    const ev = { emit: (name, data) => events.push([name, data]) }
    await processMessage(msg, { ev, creds: { me: { id: '3@s.whatsapp.net' }, accountSettings: {} }, logger: undefined, options: {}, keyStore: {}, signalRepository: {}, getMessage: async () => undefined })
    return events.filter(([name]) => name === 'group.member-tag.update').map(([, data]) => data)
}

test('a member tag change reports the admin badge, and a removed tag as an empty label', async () => {
    const [on] = await run(tagMessage({ label: 'Chef', labelTimestamp: 1, showAdminBadge: true }))
    assert.equal(on.label, 'Chef')
    assert.equal(on.showAdminBadge, true)
    const [removed] = await run(tagMessage({ label: '', labelTimestamp: 2 }))
    assert.equal(removed.label, '')
    assert.equal(removed.showAdminBadge, false)
})
