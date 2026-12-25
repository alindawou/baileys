/**
 * Uploads images not already uploaded to WA's servers
 */
export function uploadingNecessaryImagesOfProduct(product: any, waUploadToServer: any, timeoutMs?: number): Promise<any>;
export function parseCatalogNode(node: any): {
    products: any;
    nextPageCursor: any;
};
export function parseProductGraphQL(product: any): {
    id: string;
    imageUrls: { requested: string; original: string };
    images: { requested: string; original: string }[];
    reviewStatus: { whatsapp: string };
    availability: 'in stock' | 'out of stock';
    name: string;
    retailerId?: string;
    url?: string;
    description: string;
    price: number;
    salePrice?: number;
    currency: string;
    isHidden: boolean;
};
/** `product_info` of the catalog add/edit mutations; images must already be uploaded. */
export function toProductGraphQLInput(product: any): {
    name: string;
    media: {
        image: {
            url: string;
        }[];
    };
    is_hidden?: boolean;
    description?: string;
    url?: string;
    retailer_id?: string;
    currency?: string;
    price?: string;
    compliance_info?: {
        country_code_origin: string;
    };
    compliance_category?: 'COUNTRY_ORIGIN_EXEMPT';
};
export function parseCatalogGraphQL(response: any): {
    products: ReturnType<typeof parseProductGraphQL>[];
    nextPageCursor?: string;
};
export function parseCollectionsGraphQL(response: any): {
    collections: { id: string; name: string; products: ReturnType<typeof parseProductGraphQL>[]; status: { status: string; canAppeal: boolean } }[];
};
export function parseCollectionsNode(node: any): {
    collections: any;
};
export function parseOrderDetailsNode(node: any): {
    price: {
        total: number;
        currency: any;
    };
    products: any;
};
export function toProductNode(productId: any, product: any): {
    tag: string;
    attrs: {
        compliance_category: string;
        is_hidden: any;
    };
    content: {
        tag: string;
        attrs: {};
        content: any;
    }[];
};
export function parseProductNode(productNode: any): {
    id: any;
    imageUrls: {
        requested: any;
        original: any;
    };
    reviewStatus: {
        whatsapp: any;
    };
    availability: string;
    name: any;
    retailerId: any;
    url: any;
    description: any;
    price: number;
    currency: any;
    isHidden: boolean;
};
export function uploadingNecessaryImages(images: any, waUploadToServer: any, timeoutMs?: number): Promise<any[]>;
