// Catalog writes over Facebook GraphQL (WhiskeySockets/Baileys 25713f1d64): token exchange and mutations
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'

const ROOT = new URL('..', import.meta.url).pathname.replace(/\/$/, '')
const graph = await import(`${ROOT}/lib/Socket/business-graphql.js`)
const business = await import(`${ROOT}/lib/Utils/business.js`)

const nonceNotification = nonce => ({
    tag: 'notification',
    attrs: { from: 's.whatsapp.net', type: 'business', id: '1', t: '1' },
    content: [{ tag: 'wa_ad_account_nonce', attrs: {}, content: Buffer.from(nonce) }]
})

const tokenResult = (token, actor) => ({
    tag: 'iq',
    attrs: { type: 'result' },
    content: [
        { tag: 'access_token', attrs: {}, content: Buffer.from(token) },
        { tag: 'business_person', attrs: { id: actor } }
    ]
})

const makeClient = (...tokens) => {
    const ws = new EventEmitter()
    const sent = []
    let issued = 0
    const query = async node => {
        sent.push(node)
        if (node.attrs.smax_id === '118') {
            // the push races the IQ result, as on the wire
            ws.emit('CB:notification,type:business,wa_ad_account_nonce', nonceNotification(`nonce-${issued + 1}`))
            return { tag: 'iq', attrs: { type: 'result' }, content: [{ tag: 'result', attrs: { status: 'Success' } }] }
        }
        if (node.attrs.smax_id === '104') {
            const [token, actor] = tokens[issued++]
            return tokenResult(token, actor)
        }
        throw new Error('unexpected query')
    }
    const client = graph.makeBusinessGraphQLClient({ query, ws, getMeId: () => '22900000000:3@s.whatsapp.net', logger: undefined, config: {} })
    return { client, sent }
}

const withFetch = async (responses, run) => {
    const original = globalThis.fetch
    const calls = []
    globalThis.fetch = async (url, init) => {
        calls.push({ url, init, body: JSON.parse(init.body) })
        const [status, body] = responses.shift()
        return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
    }
    try {
        await run(calls)
    } finally {
        globalThis.fetch = original
    }
}

test('a mutation gets the token from the nonce exchange and signs as the business person', async () => {
    const { client, sent } = makeClient(['tok-1', 'actor-1'])
    await withFetch([[200, { data: { xfb_whatsapp_catalog_add_product: { product: { id: '7' } } } }]], async calls => {
        const data = await client.executeCatalogMutation('DOC', { product: { name: 'x' } })
        assert.equal(data.xfb_whatsapp_catalog_add_product.product.id, '7')
        assert.equal(calls[0].url, graph.FACEBOOK_GRAPHQL_ENDPOINT)
        assert.equal(calls[0].body.access_token, 'tok-1')
        assert.equal(calls[0].body.doc_id, 'DOC')
        assert.equal(calls[0].body.locale, 'en_US')
        assert.deepEqual(calls[0].body.variables, { input: { product: { name: 'x' }, actor_id: 'actor-1' } })
        assert.equal(calls[0].init.headers['X-WA-Device-ID'], '3')
    })
    const code = sent[1].content[0].content[0]
    assert.equal(code.tag, 'code')
    assert.equal(code.content, 'nonce-1')
})

test('the token is cached between calls', async () => {
    const { client, sent } = makeClient(['tok-1', 'actor-1'])
    await withFetch([[200, { data: { a: 1 } }], [200, { data: { b: 2 } }]], async () => {
        await client.executeCatalogMutation('DOC', {})
        await client.executeCatalogOwnerQuery('DOC', {})
    })
    assert.equal(sent.length, 2)
})

test('a rejected token is fetched again once', async () => {
    const { client } = makeClient(['old', 'actor-1'], ['new', 'actor-2'])
    await withFetch([[200, { errors: [{ code: 190, message: 'expired' }] }], [200, { data: { ok: true } }]], async calls => {
        assert.deepEqual(await client.executeCatalogMutation('DOC', {}), { ok: true })
        assert.equal(calls[0].body.access_token, 'old')
        assert.equal(calls[1].body.access_token, 'new')
        assert.equal(calls[1].body.variables.input.actor_id, 'actor-2')
    })
})

test('other GraphQL errors keep their code for the caller', async () => {
    const { client } = makeClient(['tok', 'actor'])
    await withFetch([[200, { errors: [{ code: 2498052, message: 'no catalog' }] }]], async () => {
        await assert.rejects(client.executeCatalogMutation('DOC', {}), err => err.data.errors[0].code === 2498052)
    })
})

test('public product queries use the WhatsApp catalog endpoint and app token', async () => {
    const { client, sent } = makeClient()
    await withFetch([[200, { data: { xwa_product_catalog_get_product: {} } }]], async calls => {
        await client.executeCatalogQuery('DOC', { product: { product_id: '1' } })
        assert.equal(calls[0].url, graph.WHATSAPP_CATALOG_GRAPHQL_ENDPOINT)
        assert.equal(calls[0].body.access_token, graph.WHATSAPP_CATALOG_GRAPHQL_ACCESS_TOKEN)
        assert.equal(calls[0].body.lang, 'en_US')
        assert.equal(calls[0].init.headers['X-WA-Device-ID'], undefined)
    })
    assert.equal(sent.length, 0)
})

test('a token reply without business_person is refused without leaking the token', () => {
    assert.throws(() => graph.parseAccessTokenResponse({ tag: 'iq', attrs: {}, content: [{ tag: 'access_token', attrs: {}, content: 'secret' }] }), err => !err.message.includes('secret'))
})

test('product_info keeps the mutation field names', () => {
    const info = business.toProductGraphQLInput({
        name: 'Badge', description: 'Cadre', retailerId: 'SKU', price: 5000000, currency: 'XOF', url: 'https://mougni.com',
        isHidden: false, originCountryCode: undefined, images: [{ url: 'https://mmg.whatsapp.net/x' }]
    })
    assert.deepEqual(info, {
        name: 'Badge', media: { image: [{ url: 'https://mmg.whatsapp.net/x' }] }, is_hidden: false, description: 'Cadre',
        url: 'https://mougni.com', retailer_id: 'SKU', currency: 'XOF', price: '5000000', compliance_category: 'COUNTRY_ORIGIN_EXEMPT'
    })
    assert.throws(() => business.toProductGraphQLInput({ name: 'x', images: [{ stream: null }] }))
})
