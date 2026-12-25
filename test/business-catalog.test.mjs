// Catalogs over WhatsApp Web's GraphQL (WhiskeySockets/Baileys 4f1b4003a8): reply shape observed on 2026-12-25
import { test } from 'node:test'
import assert from 'node:assert/strict'

const ROOT = new URL('..', import.meta.url).pathname.replace(/\/$/, '')
const business = await import(`${ROOT}/lib/Utils/business.js`)
const socket = await import(`${ROOT}/lib/Socket/business.js`)

const reply = {
    product_catalog: {
        products: [
            {
                id: '24880069411670225', retailer_id: null, is_hidden: null, product_availability: 'IN_STOCK',
                name: 'Pizza', description: 'À partir de 5000fr', url: null, currency: null, price: null,
                status_info: { can_appeal: null, status: 'APPROVED' }, sale_price: null,
                media: { images: [
                    { id: '1', original_image_url: 'https://mmg.whatsapp.net/a-big', request_image_url: 'https://mmg.whatsapp.net/a-small' },
                    { id: '2', original_image_url: 'https://mmg.whatsapp.net/b-big', request_image_url: 'https://mmg.whatsapp.net/b-small' }
                ], videos: [] }
            },
            { id: '2', name: 'Gâteau', price: '5000000', currency: 'XOF', is_hidden: 'ISHIDDEN_TRUE', product_availability: 'OUT_OF_STOCK', sale_price: { price: '4500000' } }
        ],
        paging: { before: '', after: 'CURSOR' }
    }
}

test('a GraphQL catalog page becomes products and a cursor', () => {
    const { products, nextPageCursor } = business.parseCatalogGraphQL(reply)
    assert.equal(nextPageCursor, 'CURSOR')
    assert.equal(products[0].name, 'Pizza')
    assert.deepEqual(products[0].imageUrls, { requested: 'https://mmg.whatsapp.net/a-small', original: 'https://mmg.whatsapp.net/a-big' })
    assert.equal(products[0].images.length, 2)
    assert.equal(products[0].reviewStatus.whatsapp, 'APPROVED')
    assert.equal(products[0].price, 0)
    assert.equal(products[0].isHidden, false)
    assert.equal(products[1].price, 5000000)
    assert.equal(products[1].salePrice, 4500000)
    assert.equal(products[1].isHidden, true)
    assert.equal(products[1].availability, 'out of stock')
})

test('the last page has no cursor, an empty catalog no products', () => {
    const { products, nextPageCursor } = business.parseCatalogGraphQL({ product_catalog: { products: [], paging: { before: '', after: '' } } })
    assert.deepEqual(products, [])
    assert.equal(nextPageCursor, undefined)
})

test('collections keep their products and review status', () => {
    const { collections } = business.parseCollectionsGraphQL({ collections: [{ id: 'c1', name: 'Gâteaux', products: reply.product_catalog.products, status_info: { status: 'APPROVED', can_appeal: 'true' } }] })
    assert.equal(collections[0].products.length, 2)
    assert.deepEqual(collections[0].status, { status: 'APPROVED', canAppeal: true })
    assert.deepEqual(business.parseCollectionsGraphQL({ collections: [] }), { collections: [] })
})

test('the endpoint and query ids are the ones WhatsApp Web uses', () => {
    assert.equal(socket.CATALOG_GRAPHQL_ENDPOINT, 'https://graph.whatsapp.com/graphql/catalog')
    assert.match(socket.CATALOG_GRAPHQL_ACCESS_TOKEN, /^WA\|\d+\|[0-9a-f]{32}$/)
    assert.equal(socket.CatalogQueryIds.CATALOG, '29516483177936279')
    assert.equal(socket.CatalogQueryIds.COLLECTIONS, '29398139243143451')
    assert.ok(Object.values(socket.CatalogQueryIds).every(id => /^\d+$/.test(id)))
})
