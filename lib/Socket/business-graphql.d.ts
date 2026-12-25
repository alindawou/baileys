export const FACEBOOK_GRAPHQL_ENDPOINT: "https://graph.facebook.com/graphql";
export const WHATSAPP_CATALOG_GRAPHQL_ENDPOINT: "https://graph.whatsapp.com/graphql/catalog";
export const WHATSAPP_CATALOG_GRAPHQL_ACCESS_TOKEN: string;
export type BusinessAccessToken = {
    token: string;
    /** `business_person` id, sent as the mutation's `actor_id` */
    actorId: string;
};
export function isFacebookGraphQLAuthError(error: unknown): boolean;
export function makeSilentNonceRequest(): import('../WABinary/types.js').BinaryNode;
export function makeAccessTokenRequest(nonce: string): import('../WABinary/types.js').BinaryNode;
export function parseAccessTokenResponse(node: import('../WABinary/types.js').BinaryNode): BusinessAccessToken;
export function makeBusinessGraphQLClient(deps: {
    query: (node: import('../WABinary/types.js').BinaryNode, timeoutMs?: number) => Promise<import('../WABinary/types.js').BinaryNode>;
    ws: import('node:events').EventEmitter;
    getMeId: () => string | undefined;
    logger?: any;
    config?: any;
}): {
    getAccessToken: () => Promise<BusinessAccessToken>;
    invalidateAccessToken: (token: BusinessAccessToken) => void;
    executeCatalogMutation: <T = any>(docId: string, input: Record<string, unknown>) => Promise<T>;
    executeCatalogOwnerQuery: <T = any>(docId: string, request: Record<string, unknown>) => Promise<T>;
    executeCatalogQuery: <T = any>(docId: string, request: Record<string, unknown>) => Promise<T>;
};
