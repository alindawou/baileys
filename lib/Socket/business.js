import { HttpError } from '../Addon/index.js';
import { getRawMediaUploadData } from '../Utils/index.js';
import { parseCatalogGraphQL, parseCollectionsGraphQL, parseOrderDetailsNode, parseProductGraphQL, toProductGraphQLInput, uploadingNecessaryImagesOfProduct } from '../Utils/business.js';
import { isLidUser, isPnUser, jidDecode, jidNormalizedUser, S_WHATSAPP_NET } from '../WABinary/index.js';
import { makeBusinessGraphQLClient } from './business-graphql.js';
import { getBinaryNodeChild } from '../WABinary/generic-utils.js';
import { makeMessagesRecvSocket } from './messages-recv.js';
/** WhatsApp Web's catalog GraphQL endpoint and the public app token it ships with (WAWebGraphQLConstants). */
export const CATALOG_GRAPHQL_ENDPOINT = 'https://graph.whatsapp.com/graphql/catalog';
export const CATALOG_GRAPHQL_ACCESS_TOKEN = 'WA|787118555984857|7bb1544a3599aa180ac9a3f7688ba243';
/** Persisted query ids of WA Web (WAWebQueryCatalogQuery, WAWebQueryProductCollectionsQuery); they change with WA Web builds. */
export const CatalogQueryIds = {
    CATALOG: '29516483177936279',
    COLLECTIONS: '29398139243143451',
    CATALOG_FETCH_OWN: '9957894520961099',
    CATALOG_ADD_PRODUCT: '24249359867999500',
    CATALOG_EDIT_PRODUCT: '9889773371084956',
    CATALOG_DELETE_PRODUCT: '9376108569185474',
    CATALOG_PRODUCT: '28846496438335971',
    CATALOG_PRODUCT_FETCH_OWN: '24529100180014015',
    CATALOG_CREATE_COLLECTION: '29361942130088470',
    CATALOG_UPDATE_COLLECTION: '24486970300891371',
    CATALOG_DELETE_COLLECTIONS: '29970196299234260',
    CATALOG_PRODUCT_VISIBILITY: '9665162096898581'
};
/** WAWebQueryProductCollections treats code 2498052 as a catalog that does not exist */
const CATALOG_NOT_FOUND_CODE = 2498052;
/** Image size WA Web asks catalog queries and mutations to return */
const productImageDimensions = { width: 100, height: 100 };
export const makeBusinessSocket = (config) => {
    const sock = makeMessagesRecvSocket(config);
    const { authState, query, waUploadToServer, ws } = sock;
    const updateBussinesProfile = async (args) => {
        const node = [];
        const simpleFields = ['address', 'email', 'description'];
        node.push(...simpleFields
            .filter(key => args[key] !== undefined && args[key] !== null)
            .map(key => ({
            tag: key,
            attrs: {},
            content: args[key]
        })));
        if (args.websites !== undefined) {
            node.push(...args.websites.map(website => ({
                tag: 'website',
                attrs: {},
                content: website
            })));
        }
        if (args.hours !== undefined) {
            node.push({
                tag: 'business_hours',
                attrs: { timezone: args.hours.timezone },
                content: args.hours.days.map(dayConfig => {
                    const base = {
                        tag: 'business_hours_config',
                        attrs: {
                            day_of_week: dayConfig.day,
                            mode: dayConfig.mode
                        }
                    };
                    if (dayConfig.mode === 'specific_hours') {
                        return {
                            ...base,
                            attrs: {
                                ...base.attrs,
                                open_time: dayConfig.openTimeInMinutes,
                                close_time: dayConfig.closeTimeInMinutes
                            }
                        };
                    }
                    return base;
                })
            });
        }
        const result = await query({
            tag: 'iq',
            attrs: {
                to: S_WHATSAPP_NET,
                type: 'set',
                xmlns: 'w:biz'
            },
            content: [
                {
                    tag: 'business_profile',
                    attrs: {
                        v: '3',
                        mutation_type: 'delta'
                    },
                    content: node
                }
            ]
        });
        return result;
    };
    const updateCoverPhoto = async (photo) => {
        const { fileSha256, filePath } = await getRawMediaUploadData(photo, 'biz-cover-photo');
        const fileSha256B64 = fileSha256.toString('base64');
        const { meta_hmac, fbid, ts } = await waUploadToServer(filePath, {
            fileEncSha256B64: fileSha256B64,
            mediaType: 'biz-cover-photo'
        });
        await query({
            tag: 'iq',
            attrs: {
                to: S_WHATSAPP_NET,
                type: 'set',
                xmlns: 'w:biz'
            },
            content: [
                {
                    tag: 'business_profile',
                    attrs: {
                        v: '3',
                        mutation_type: 'delta'
                    },
                    content: [
                        {
                            tag: 'cover_photo',
                            attrs: { id: String(fbid), op: 'update', token: meta_hmac, ts: String(ts) }
                        }
                    ]
                }
            ]
        });
        return fbid;
    };
    const removeCoverPhoto = async (id) => {
        return await query({
            tag: 'iq',
            attrs: {
                to: S_WHATSAPP_NET,
                type: 'set',
                xmlns: 'w:biz'
            },
            content: [
                {
                    tag: 'business_profile',
                    attrs: {
                        v: '3',
                        mutation_type: 'delta'
                    },
                    content: [
                        {
                            tag: 'cover_photo',
                            attrs: { op: 'delete', id }
                        }
                    ]
                }
            ]
        });
    };
    /**
     * WhatsApp no longer answers the w:biz:catalog IQ (WhiskeySockets/Baileys#2717). WhatsApp Web reads
     * catalogs over HTTP GraphQL with a public app token (ported from WhiskeySockets/Baileys 4f1b4003a8):
     * any business catalog, ours included, with no session data sent.
     */
    const queryCatalogGraphQL = async (docId, variables, field) => {
        const response = await fetch(CATALOG_GRAPHQL_ENDPOINT, {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                Origin: 'https://web.whatsapp.com',
                Referer: 'https://web.whatsapp.com/'
            },
            body: JSON.stringify({ access_token: CATALOG_GRAPHQL_ACCESS_TOKEN, doc_id: docId, variables, lang: 'en_US' }),
            signal: AbortSignal.timeout(30000),
            dispatcher: config.options?.dispatcher
        });
        if (!response.ok) {
            throw new HttpError(`Catalog request failed (HTTP ${response.status})`, { statusCode: response.status >= 500 ? 502 : response.status });
        }
        const json = await response.json();
        const data = json?.data?.[field];
        if (!data) {
            // An account without a business catalog gets a field_exception instead of data.
            throw new HttpError('No catalog for this account', { statusCode: 404, data: json?.errors ?? null });
        }
        return data;
    };
    const catalogJid = (jid) => jidNormalizedUser(jid || authState.creds.me?.lid || authState.creds.me?.id);
    const getCatalog = async ({ jid, limit, cursor } = {}) => {
        const productCatalog = {
            jid: catalogJid(jid),
            allow_shop_source: 'ALLOWSHOPSOURCE_FALSE',
            width: '100',
            height: '100',
            // WhatsApp sends at least 10 products per page
            limit: String(limit || 10)
        };
        if (cursor) {
            productCatalog.after = cursor;
        }
        const result = await queryCatalogGraphQL(CatalogQueryIds.CATALOG, { request: { product_catalog: productCatalog } }, 'xwa_product_catalog_get_product_catalog');
        return parseCatalogGraphQL(result);
    };
    const getCollections = async (jid, limit = 51) => {
        const result = await queryCatalogGraphQL(CatalogQueryIds.COLLECTIONS, {
            request: {
                collections: {
                    collection_limit: String(limit),
                    item_limit: String(limit),
                    width: '100',
                    height: '100',
                    biz_jid: catalogJid(jid)
                }
            }
        }, 'xwa_product_catalog_get_collections');
        return parseCollectionsGraphQL(result);
    };
    const getOrderDetails = async (orderId, tokenBase64) => {
        const result = await query({
            tag: 'iq',
            attrs: {
                to: S_WHATSAPP_NET,
                type: 'get',
                xmlns: 'fb:thrift_iq',
                smax_id: '5'
            },
            content: [
                {
                    tag: 'order',
                    attrs: {
                        op: 'get',
                        id: orderId
                    },
                    content: [
                        {
                            tag: 'image_dimensions',
                            attrs: {},
                            content: [
                                {
                                    tag: 'width',
                                    attrs: {},
                                    content: Buffer.from('100')
                                },
                                {
                                    tag: 'height',
                                    attrs: {},
                                    content: Buffer.from('100')
                                }
                            ]
                        },
                        {
                            tag: 'token',
                            attrs: {},
                            content: Buffer.from(tokenBase64)
                        }
                    ]
                }
            ]
        });
        return parseOrderDetailsNode(result);
    };
    const businessGraphQL = makeBusinessGraphQLClient({
        query,
        ws,
        getMeId: () => authState.creds.me?.id,
        logger: config.logger,
        config
    });
    /** Mirrors WAWebUserUtils.isMeAccount: no jid, our PN or our LID */
    const isOwnCatalogJid = (jid) => {
        if (!jid) {
            return true;
        }
        const target = jidNormalizedUser(jid);
        const me = authState.creds.me;
        return (!!me?.id && target === jidNormalizedUser(me.id)) || (!!me?.lid && target === jidNormalizedUser(me.lid));
    };
    const ownCatalogJid = () => jidNormalizedUser(authState.creds.me?.lid || authState.creds.me?.id);
    const checkedCatalogJid = (jid) => {
        if (!authState.creds.me?.id && jid === undefined) {
            throw new HttpError('Not authenticated', { statusCode: 401 });
        }
        if (isOwnCatalogJid(jid)) {
            return ownCatalogJid();
        }
        const address = jidNormalizedUser(jid);
        if (!jidDecode(address)?.user || !(isLidUser(address) || isPnUser(address))) {
            throw new HttpError('Invalid catalog owner', { statusCode: 400 });
        }
        return address;
    };
    const isCatalogNotFound = (error) => {
        const errors = error instanceof HttpError && error.data?.errors;
        return !!errors && errors.length > 0 && errors.every(err => err.code === CATALOG_NOT_FOUND_CODE);
    };
    const checkIds = (ids) => {
        if (!Array.isArray(ids) || !ids.length || ids.some(id => typeof id !== 'string' || !id.trim()) || new Set(ids).size !== ids.length) {
            throw new HttpError('Expected distinct, non-empty catalog IDs', { statusCode: 400 });
        }
    };
    /**
     * Our own catalog as its owner sees it (WAWebQueryCatalog for isMeAccount): hidden and
     * pending products included. Needs the business token, so only on a WhatsApp Business account.
     */
    const getOwnCatalog = async ({ limit, cursor } = {}) => {
        const response = await businessGraphQL.executeCatalogOwnerQuery(CatalogQueryIds.CATALOG_FETCH_OWN, {
            product_catalog: {
                width: '100',
                height: '100',
                limit: String(limit || 10),
                ...(cursor ? { after: cursor } : {}),
                jid: ownCatalogJid(),
                allow_shop_source: false
            },
            platform: 'WEB'
        });
        return parseCatalogGraphQL(response.xfb_whatsapp_catalog ?? null);
    };
    /** One product with all its images, as the owner (token) or as any visitor (public endpoint) */
    const getCatalogProduct = async (productId, jid) => {
        if (typeof productId !== 'string' || !productId.trim()) {
            throw new HttpError('Missing product ID', { statusCode: 400 });
        }
        const request = {
            product: {
                jid: checkedCatalogJid(jid),
                product_id: productId,
                width: '100',
                height: '100',
                fetch_compliance_info: 'false',
                variant_thumbnail_height: null,
                variant_thumbnail_width: null
            }
        };
        try {
            const result = isOwnCatalogJid(jid)
                ? (await businessGraphQL.executeCatalogOwnerQuery(CatalogQueryIds.CATALOG_PRODUCT_FETCH_OWN, request)).xfb_whatsapp_catalog_product
                : (await businessGraphQL.executeCatalogQuery(CatalogQueryIds.CATALOG_PRODUCT, request)).xwa_product_catalog_get_product;
            const product = result?.product_catalog?.product;
            if (!product?.id) {
                throw new HttpError('Missing catalog product', { statusCode: 502 });
            }
            return parseProductGraphQL(product);
        }
        catch (error) {
            if (isCatalogNotFound(error)) {
                return undefined;
            }
            throw error;
        }
    };
    const parseProductMutation = (product, root) => {
        if (!product?.id) {
            throw new HttpError(`Unexpected ${root} response, product is missing`, { statusCode: 502 });
        }
        return parseProductGraphQL(product);
    };
    /** Edits a product (WAWebBizCatalogManagementEditProductMutation) */
    const productUpdate = async (productId, update) => {
        update = await uploadingNecessaryImagesOfProduct(update, waUploadToServer);
        const response = await businessGraphQL.executeCatalogMutation(CatalogQueryIds.CATALOG_EDIT_PRODUCT, {
            product: {
                biz_jid: ownCatalogJid(),
                product_id: productId,
                ...productImageDimensions,
                product_info: toProductGraphQLInput(update)
            }
        });
        return parseProductMutation(response.xfb_whatsapp_catalog_edit_product?.product, 'xfb_whatsapp_catalog_edit_product');
    };
    /** Adds a product (WAWebBizCatalogManagementAddProductMutation) */
    const productCreate = async (create) => {
        create.isHidden = !!create.isHidden;
        create = await uploadingNecessaryImagesOfProduct(create, waUploadToServer);
        const response = await businessGraphQL.executeCatalogMutation(CatalogQueryIds.CATALOG_ADD_PRODUCT, {
            product: {
                biz_jid: ownCatalogJid(),
                ...productImageDimensions,
                product_info: toProductGraphQLInput(create)
            }
        });
        return parseProductMutation(response.xfb_whatsapp_catalog_add_product?.product, 'xfb_whatsapp_catalog_add_product');
    };
    /** Deletes products (WAWebBizCatalogManagementDeleteProductMutation) */
    const productDelete = async (productIds) => {
        checkIds(productIds);
        const response = await businessGraphQL.executeCatalogMutation(CatalogQueryIds.CATALOG_DELETE_PRODUCT, {
            biz_jid: ownCatalogJid(),
            product_ids: productIds
        });
        const deleted = response.xfb_whatsapp_catalog_delete_product?.deleted_count;
        if (typeof deleted !== 'number') {
            throw new HttpError('Unexpected xfb_whatsapp_catalog_delete_product response, deleted_count is missing', { statusCode: 502 });
        }
        return { deleted };
    };
    /** Shows or hides a product without editing it */
    const setProductVisibility = async (productId, visible) => {
        checkIds([productId]);
        if (typeof visible !== 'boolean') {
            throw new HttpError('Expected a visibility flag', { statusCode: 400 });
        }
        const response = await businessGraphQL.executeCatalogMutation(CatalogQueryIds.CATALOG_PRODUCT_VISIBILITY, {
            jid: ownCatalogJid(),
            products: [{ product_id: productId, is_hidden: !visible }]
        });
        if (response.xfb_whatsapp_catalog_product_visibility_update?.success !== true) {
            throw new HttpError('Product visibility update failed', { statusCode: 502 });
        }
    };
    const saveCollection = async (create, fields) => {
        const root = create ? 'xfb_whatsapp_catalog_create_collection' : 'xfb_whatsapp_catalog_update_collection';
        const response = await businessGraphQL.executeCatalogMutation(create ? CatalogQueryIds.CATALOG_CREATE_COLLECTION : CatalogQueryIds.CATALOG_UPDATE_COLLECTION, { collection: { ...fields, biz_jid: ownCatalogJid() } });
        const collection = response[root]?.collection;
        if (!collection?.id || !collection.status_info?.status) {
            throw new HttpError('Missing collection or review status', { statusCode: 502 });
        }
        return { id: collection.id, reviewStatus: collection.status_info.status };
    };
    const createCollection = async (name, productIds) => {
        if (typeof name !== 'string' || !name.trim()) {
            throw new HttpError('Missing collection name', { statusCode: 400 });
        }
        checkIds(productIds);
        return saveCollection(true, { name, product_ids: productIds });
    };
    const updateCollection = async (id, { name, add = [], remove = [] } = {}) => {
        if (typeof id !== 'string' || !id.trim() || (name !== undefined && !String(name).trim()) || (!name && !add.length && !remove.length)) {
            throw new HttpError('Invalid collection update', { statusCode: 400 });
        }
        if (add.length || remove.length) {
            checkIds([...add, ...remove]);
        }
        return saveCollection(false, {
            id,
            name,
            ...(add.length ? { add: { ids: add } } : {}),
            ...(remove.length ? { remove: { ids: remove } } : {})
        });
    };
    const deleteCollections = async (ids) => {
        checkIds(ids);
        const response = await businessGraphQL.executeCatalogMutation(CatalogQueryIds.CATALOG_DELETE_COLLECTIONS, {
            collections: { collection_ids: ids, biz_jid: ownCatalogJid() }
        });
        if (response.xfb_whatsapp_catalog_delete_collections?.success !== true) {
            throw new HttpError('Collection deletion failed', { statusCode: 502 });
        }
    };
    return {
        ...sock,
        logger: config.logger,
        getOrderDetails,
        getCatalog,
        getOwnCatalog,
        getCatalogProduct,
        getCollections,
        createCollection,
        updateCollection,
        deleteCollections,
        setProductVisibility,
        productCreate,
        productDelete,
        productUpdate,
        updateBussinesProfile,
        updateBusinessProfile: updateBussinesProfile,
        updateCoverPhoto,
        removeCoverPhoto
    };
};
