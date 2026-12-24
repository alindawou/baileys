// Chat themes, ported from WhiskeySockets/Baileys 95adc2b9a5 and 2d0b3c0606
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createDecipheriv } from 'node:crypto'
import { promises as fs } from 'node:fs'

const ROOT = new URL('..', import.meta.url).pathname.replace(/\/$/, '')
const lib = await import(`${ROOT}/lib/index.js`)
const { default: processMessage } = await import(`${ROOT}/lib/Utils/process-message.js`)
const { hkdf } = await import(`${ROOT}/lib/Utils/crypto.js`)
const { proto } = await import(`${ROOT}/WAProto/index.js`)

const GROUP = '120363000000000000@g.us'
const MEMBER = '100000000000001@lid'
const MEMBER_PN = '5550001111@s.whatsapp.net'
const quiet = { warn() {}, info() {}, debug() {}, trace() {}, error() {}, child() { return quiet } }

const build = async (chatTheme, opts = {}) => {
    const content = await lib.generateWAMessageContent({ chatTheme }, { jid: GROUP, logger: quiet, ...opts })
    const decoded = proto.Message.decode(proto.Message.encode(content).finish())
    assert.equal(decoded.protocolMessage.type, proto.Message.ProtocolMessage.Type.CHAT_THEME_SETTING)
    return decoded.protocolMessage.chatThemeSetting
}
const received = (setting, key = {}) => ({
    key: { remoteJid: GROUP, participant: MEMBER, participantAlt: MEMBER_PN, fromMe: false, id: 'THEME_1', ...key },
    message: { protocolMessage: { type: proto.Message.ProtocolMessage.Type.CHAT_THEME_SETTING, chatThemeSetting: setting } },
    messageTimestamp: 1675888000
})

test('a chat theme sends colors, solid wallpapers and stock wallpapers', async () => {
    const before = Date.now()
    const colors = await build({ colorScheme: 'Royal-Blue@Tonal' })
    assert.equal(colors.colorSchemeId, 'Royal-Blue@Tonal')
    assert.ok(Number(colors.settingTimestampMs) >= before)
    const { solidColor } = await build({ wallpaper: { type: 'solid', color: { light: '#11223344', dark: '#445566' }, doodleColor: '#AABBCC80', doodle: false } })
    assert.equal(solidColor.backgroundLightArgb, 0xff112233)
    assert.equal(solidColor.backgroundDarkArgb, 0xff445566)
    assert.equal(solidColor.doodleLightArgb, 0x80aabbcc)
    assert.equal(solidColor.isDoodleEnabled, false)
    const stock = await build({ wallpaper: { type: 'stock', id: 'wallpaper_sunset_001', dim: 0.5 } })
    assert.equal(stock.stockImage.stockImageId, 'wallpaper_sunset_001')
    assert.equal(stock.stockImage.dimLevel, 0.5)
    assert.equal((await build(false)).clearTheme, true)
})

test('a custom wallpaper is uploaded with the keys Android uses', async () => {
    let encrypted, path
    const upload = async (file, { mediaType }) => {
        assert.equal(mediaType, 'chat-wallpaper-image')
        path = file
        encrypted = await fs.readFile(file)
        return { mediaUrl: 'https://mmg.whatsapp.net/x', directPath: '/x' }
    }
    const picture = Buffer.from('a picture')
    const { customImage } = await build({ wallpaper: { type: 'custom', image: picture, dim: 0.25 } }, { upload })
    assert.equal(customImage.directPath, '/x')
    const keys = Buffer.from(hkdf(customImage.mediaKey, 112, { info: 'WhatsApp Chat Wallpaper Keys' }))
    const decipher = createDecipheriv('aes-256-cbc', keys.subarray(16, 48), keys.subarray(0, 16))
    assert.deepEqual(Buffer.concat([decipher.update(encrypted.subarray(0, -10)), decipher.final()]), picture)
    await assert.rejects(fs.access(path))
    await assert.rejects(build({ wallpaper: { type: 'custom', image: Buffer.from('x') } }, { upload: async () => ({ directPath: '' }) }), /directPath/)
})

test('a chat theme refuses bad values and chats that cannot have one', async () => {
    await assert.rejects(build({}), /colorScheme or a wallpaper/)
    await assert.rejects(build({ wallpaper: { type: 'solid', color: 'red' } }), /#RRGGBB/)
    await assert.rejects(build({ wallpaper: { type: 'stock', id: 'x', dim: 2 } }), /between 0 and 1/)
    await assert.rejects(build({ colorScheme: 'Lemon' }, { jid: '1@newsletter' }), /group or a private chat/)
})

test('a received theme is read with the author, and removal gives a null theme', () => {
    const change = lib.getChatThemeChange(received({ colorSchemeId: 'Lemon', settingTimestampMs: Date.now(), solidColor: { backgroundLightArgb: 0xff112233, backgroundDarkArgb: 0xff445566 } }))
    assert.equal(change.id, GROUP)
    assert.equal(change.author, MEMBER)
    assert.equal(change.authorAlt, MEMBER_PN)
    assert.deepEqual(change.theme, { colorScheme: 'Lemon', wallpaper: { type: 'solid', color: { light: '#112233', dark: '#445566' } } })
    assert.equal(lib.getChatThemeChange(received({ clearTheme: true, settingTimestampMs: Date.now() })).theme, null)
    assert.equal(lib.getChatThemeChange(received({ colorSchemeId: 'Lemon', settingTimestampMs: Date.now() + 3600_000 })), undefined)
})

test('processMessage emits chat-theme.update', async () => {
    const events = []
    const ev = { emit: (name, data) => events.push([name, data]) }
    await processMessage(received({ colorSchemeId: 'Lemon', settingTimestampMs: Date.now() }), { ev, creds: { me: { id: '3@s.whatsapp.net' }, accountSettings: {} }, logger: undefined, options: {}, keyStore: {}, signalRepository: {}, getMessage: async () => undefined })
    const themes = events.filter(([name]) => name === 'chat-theme.update')
    assert.equal(themes.length, 1)
    assert.equal(themes[0][1].theme.colorScheme, 'Lemon')
})
