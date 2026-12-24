// Features and fixes ported from WhiskeySockets/Baileys
import { test } from 'node:test'
import assert from 'node:assert/strict'

const ROOT = new URL('..', import.meta.url).pathname.replace(/\/$/, '')
const lib = await import(`${ROOT}/lib/index.js`)

const quiet = { warn() {}, info() {}, debug() {}, trace() {}, error() {}, child() { return quiet } }

test('correctAnswer alone makes a quiz, and the answer must be one of the options', async () => {
    const msg = await lib.generateWAMessageContent({ poll: { name: 'Capitale du Bénin ?', values: ['Cotonou', 'Porto-Novo'], correctAnswer: 'Porto-Novo' } }, { logger: quiet })
    const quiz = msg.pollCreationMessageV5
    assert.equal(quiz.pollType, 1)
    assert.equal(quiz.selectableOptionsCount, 1)
    assert.equal(quiz.correctAnswer.optionName, 'Porto-Novo')
    await assert.rejects(lib.generateWAMessageContent({ poll: { name: 'Q', values: ['A', 'B'], correctAnswer: 'C' } }, { logger: quiet }), /one of poll.values/)
    await assert.rejects(lib.generateWAMessageContent({ poll: { name: 'Q', values: ['A', 'B'], correctAnswer: 'A', selectableCount: 2 } }, { logger: quiet }), /must be 1/)
    await assert.rejects(lib.generateWAMessageContent({ poll: { name: 'Q', values: ['A', 'B'], correctAnswer: 'A', canAddOption: true } }, { logger: quiet }), /canAddOption/)
    const poll = await lib.generateWAMessageContent({ poll: { name: 'Q', values: ['A', 'B'] } }, { logger: quiet })
    assert.ok(!poll.pollCreationMessageV5)
})
