// Status audience (close friends and custom lists), ported from WhiskeySockets/Baileys 03147bf951 and follow-ups
import { test } from 'node:test'
import assert from 'node:assert/strict'

const ROOT = new URL('..', import.meta.url).pathname.replace(/\/$/, '')
const lib = await import(`${ROOT}/lib/index.js`)
const { proto } = await import(`${ROOT}/WAProto/index.js`)

const { StatusDistributionMode } = proto.SyncActionValue.StatusPrivacyAction
const { AudienceType } = proto.ContextInfo.StatusAudienceMetadata

test('a status shared with a list carries its name and emoji, on a copy of the content', () => {
    const content = { conversation: 'Bonne fête' }
    const msg = lib.generateWAMessageFromContent('status@broadcast', content, { userJid: '1@s.whatsapp.net', statusAudience: { name: 'Famille', emoji: '🏠' } })
    const meta = msg.message.extendedTextMessage.contextInfo.statusAudienceMetadata
    assert.equal(msg.message.extendedTextMessage.text, 'Bonne fête')
    assert.equal(meta.audienceType, AudienceType.CUSTOM_LIST)
    assert.equal(meta.listName, 'Famille')
    assert.equal(meta.listEmoji, '🏠')
    assert.deepEqual(content, { conversation: 'Bonne fête' })
})

test('the audience is ignored outside statuses and on protocol messages', () => {
    const chat = lib.generateWAMessageFromContent('2@s.whatsapp.net', { conversation: 'Salut' }, { userJid: '1@s.whatsapp.net', statusAudience: { name: 'X' } })
    assert.equal(chat.message.conversation, 'Salut')
    const image = lib.generateWAMessageFromContent('status@broadcast', { imageMessage: { caption: 'Photo' } }, { userJid: '1@s.whatsapp.net', statusAudience: {} })
    assert.equal(image.message.imageMessage.contextInfo.statusAudienceMetadata.audienceType, AudienceType.CUSTOM_LIST)
    assert.ok(!image.message.imageMessage.contextInfo.statusAudienceMetadata.listName)
})

test('a status audience setting is checked and its numbers cleaned', () => {
    const clean = lib.normalizeStatusAudienceSetting({
        mode: StatusDistributionMode.CLOSE_FRIENDS,
        customLists: [{ listId: 'cf', isSelected: true, userJid: ['229000:3@s.whatsapp.net', '229000@s.whatsapp.net'] }]
    })
    assert.deepEqual(clean.customLists[0].userJid, ['229000@s.whatsapp.net'])
    assert.throws(() => lib.normalizeStatusAudienceSetting({}), /valid mode/)
    assert.throws(() => lib.normalizeStatusAudienceSetting({ mode: StatusDistributionMode.CUSTOM_LIST, customLists: [{ listId: 'a' }] }), /isSelected/)
    assert.throws(() => lib.normalizeStatusAudienceSetting({ mode: StatusDistributionMode.CONTACTS, customLists: [{ isSelected: true }] }), /listId/)
})

test('updateStatusAudience becomes a status_privacy app-state patch', () => {
    const patch = lib.chatModificationToAppPatch({ statusAudience: { mode: StatusDistributionMode.CONTACTS } }, '')
    assert.deepEqual(patch.index, ['status_privacy'])
    assert.equal(patch.type, 'regular_high')
    assert.equal(patch.syncAction.statusPrivacy.mode, StatusDistributionMode.CONTACTS)
})
