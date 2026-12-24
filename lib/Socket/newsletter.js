import { proto } from '../../WAProto/index.js';
import { HttpError } from '../Addon/index.js';
import { QueryIds, XWAPaths } from '../Types/index.js';
import { unixTimestampSeconds } from '../Utils/generics.js';
import { generateProfilePicture } from '../Utils/messages-media.js';
import { normalizeMessageContent } from '../Utils/messages.js';
import { getBinaryNodeChild, getBinaryNodeChildren, S_WHATSAPP_NET } from '../WABinary/index.js';
import { makeGroupsSocket } from './groups.js';
import { executeWMexQuery as genericExecuteWMexQuery } from './mex.js';
// WhatsApp moved the created channel from xwa2_newsletter_create to
// xwa2_notify_newsletter_on_join (the old key now comes back null), so both are read.
export const pickNewsletterCreateResult = (data) => {
    return data?.[XWAPaths.xwa2_newsletter_create] ?? data?.xwa2_notify_newsletter_on_join ?? null;
};
export const parseNewsletterCreateResponse = (response, fallback = {}) => {
    const { id, viewer_metadata: viewer } = response;
    const thread = response.thread_metadata ?? response;
    return {
        id: id,
        owner: undefined,
        name: thread.name?.text ?? thread.name ?? fallback.name,
        creation_time: thread.creation_time ? parseInt(thread.creation_time, 10) : undefined,
        description: thread.description?.text ?? thread.description ?? fallback.description ?? '',
        invite: thread.invite ?? null,
        subscribers: thread.subscribers_count != null ? parseInt(thread.subscribers_count, 10) : undefined,
        verification: thread.verification,
        picture: {
            id: thread.picture?.id,
            directPath: thread.picture?.direct_path
        },
        mute_state: viewer?.mute
    };
};
const parseNewsletterMetadata = (result) => {
    if (typeof result !== 'object' || result === null) {
        return null;
    }
    if ('id' in result && typeof result.id === 'string') {
        return result;
    }
    if ('result' in result && typeof result.result === 'object' && result.result !== null && 'id' in result.result) {
        return result.result;
    }
    return null;
};
// Posts and statuses carry <views_count count="N"/>, read by the admin. Items are the
// children holding a server_id; one level deeper is looked at too, the <statuses>
// reply having only been seen through WhatsApp Web's parser (2026-12-23).
const withServerId = (parent, depth = 0) => (Array.isArray(parent?.content) ? parent.content : [])
    .flatMap(node => node?.attrs?.server_id ? [node] : (depth < 1 ? withServerId(node, depth + 1) : []));
const decodeNewsletterText = (node) => {
    const plaintext = getBinaryNodeChild(node, 'plaintext');
    if (!plaintext?.content) {
        return null;
    }
    try {
        const m = normalizeMessageContent(proto.Message.decode(Buffer.from(plaintext.content)));
        const text = m?.conversation || m?.extendedTextMessage?.text || m?.imageMessage?.caption || m?.videoMessage?.caption || null;
        return text ? text.slice(0, 300) : null;
    }
    catch {
        return null;
    }
};
export const parseNewsletterViewItems = (parent) => withServerId(parent).map(node => {
    const views = getBinaryNodeChild(node, 'views_count');
    return {
        serverId: Number(node.attrs.server_id),
        id: node.attrs.id ?? null,
        timestamp: node.attrs.t ? Number(node.attrs.t) : null,
        views: views?.attrs?.count != null ? Number(views.attrs.count) : null,
        text: decodeNewsletterText(node)
    };
});
export const NEWSLETTER_REACTION_MODES = ['ALL', 'BASIC', 'NONE'];
export const makeNewsletterSocket = (config) => {
    const sock = makeGroupsSocket(config);
    const { query, generateMessageTag } = sock;
    const { logger } = config;
    const executeWMexQuery = (variables, queryId, dataPath) => {
        return genericExecuteWMexQuery(variables, queryId, dataPath, query, generateMessageTag);
    };
    const newsletterUpdate = async (jid, updates) => {
        const variables = {
            newsletter_id: jid,
            updates: {
                ...updates,
                settings: null
            }
        };
        return executeWMexQuery(variables, QueryIds.UPDATE_METADATA, 'xwa2_newsletter_update');
    };
    return {
        ...sock,
        executeWMexQuery,
        newsletterCreate: async (name, description) => {
            const variables = {
                input: {
                    name,
                    description: description ?? null
                }
            };
            const data = await executeWMexQuery(variables, QueryIds.CREATE);
            const created = pickNewsletterCreateResult(data);
            if (!created?.id) {
                throw new HttpError('Failed to newsletter create, no channel id in the response.', { statusCode: 400, data });
            }
            return parseNewsletterCreateResponse(created, { name, description });
        },
        newsletterUpdate,
        /**
         * Which reactions followers may leave on the channel's posts:
         * 'ALL' (any emoji), 'BASIC' (the default set) or 'NONE'.
         */
        newsletterReactionMode: async (jid, mode) => {
            const value = String(mode || '').toUpperCase();
            if (!NEWSLETTER_REACTION_MODES.includes(value)) {
                throw new HttpError(`Invalid reaction mode "${mode}", use ${NEWSLETTER_REACTION_MODES.join(', ')}`, { statusCode: 400 });
            }
            return executeWMexQuery({ newsletter_id: jid, updates: { settings: { reaction_codes: { value } } } }, QueryIds.UPDATE_METADATA, 'xwa2_newsletter_update');
        },
        newsletterSubscribers: async (jid) => {
            return executeWMexQuery({ newsletter_id: jid }, QueryIds.SUBSCRIBERS, XWAPaths.xwa2_newsletter_subscribers);
        },
        // Lia@Changes 29-01-26 --- Add newsletterSubscribed to fetch all subscribed newsletters (similar to groupFetchAllParticipating)
        newsletterSubscribed: async () => {
            return executeWMexQuery({}, QueryIds.SUBSCRIBED, XWAPaths.xwa2_newsletter_subscribed);
        },
        newsletterMetadata: async (type, key) => {
            const variables = {
                fetch_creation_time: true,
                fetch_full_image: true,
                fetch_viewer_metadata: true,
                input: {
                    key,
                    type: type.toUpperCase()
                }
            };
            const result = await executeWMexQuery(variables, QueryIds.METADATA, XWAPaths.xwa2_newsletter_metadata);
            return parseNewsletterMetadata(result);
        },
        newsletterFollow: (jid) => {
            return executeWMexQuery({ newsletter_id: jid }, QueryIds.FOLLOW, XWAPaths.xwa2_newsletter_join_v2);
        },
        newsletterUnfollow: (jid) => {
            return executeWMexQuery({ newsletter_id: jid }, QueryIds.UNFOLLOW, XWAPaths.xwa2_newsletter_leave_v2);
        },
        newsletterMute: (jid) => {
            return executeWMexQuery({ newsletter_id: jid }, QueryIds.MUTE, XWAPaths.xwa2_newsletter_mute_v2);
        },
        newsletterUnmute: (jid) => {
            return executeWMexQuery({ newsletter_id: jid }, QueryIds.UNMUTE, XWAPaths.xwa2_newsletter_unmute_v2);
        },
        newsletterUpdateName: async (jid, name) => {
            return await newsletterUpdate(jid, { name });
        },
        newsletterUpdateDescription: async (jid, description) => {
            return await newsletterUpdate(jid, { description });
        },
        newsletterUpdatePicture: async (jid, content) => {
            const { img } = await generateProfilePicture(content);
            return await newsletterUpdate(jid, { picture: img.toString('base64') });
        },
        newsletterRemovePicture: async (jid) => {
            return await newsletterUpdate(jid, { picture: '' });
        },
        newsletterReactMessage: async (jid, serverId, reaction) => {
            await query({
                tag: 'message',
                attrs: {
                    to: jid,
                    ...(reaction ? {} : { edit: '7' }),
                    type: 'reaction',
                    server_id: serverId,
                    id: generateMessageTag()
                },
                content: [
                    {
                        tag: 'reaction',
                        attrs: reaction ? { code: reaction } : {}
                    }
                ]
            });
        },
        newsletterFetchMessages: async (type, key, count, after, before) => {
            // WA Web: GetNewsletterMessages endpoint
            // Request: iq(to=s.whatsapp.net) -> messages(count, type, jid|key, [after|before])
            const messagesAttrs = {
                count: count.toString(),
                type,
                [type === 'jid' ? 'jid' : 'key']: key
            };
            if (after) {
                messagesAttrs.after = after.toString();
            }
            if (before) {
                messagesAttrs.before = before.toString();
            }
            const result = await query({
                tag: 'iq',
                attrs: {
                    id: generateMessageTag(),
                    type: 'get',
                    xmlns: 'newsletter',
                    to: S_WHATSAPP_NET
                },
                content: [
                    {
                        tag: 'messages',
                        attrs: messagesAttrs
                    }
                ]
            });
            // Response: iq -> messages(jid="newsletter_jid") -> message[]
            const messagesNode = getBinaryNodeChild(result, 'messages');
            if (!messagesNode) {
                return [];
            }
            // The response messages node carries the newsletter JID
            const newsletterJid = messagesNode.attrs.jid || (type === 'jid' ? key : undefined);
            const messages = [];
            // WA Web: mapChildrenWithTag(messages, "message", 0, 300, ...)
            for (const child of getBinaryNodeChildren(messagesNode, 'message')) {
                const plaintextNode = getBinaryNodeChild(child, 'plaintext');
                if (!plaintextNode?.content) {
                    continue;
                }
                try {
                    const contentBuf = typeof plaintextNode.content === 'string'
                        ? Buffer.from(plaintextNode.content, 'binary')
                        : Buffer.from(plaintextNode.content);
                    const messageProto = proto.Message.decode(contentBuf).toJSON();
                    const fullMessage = proto.WebMessageInfo.fromObject({
                        key: {
                            remoteJid: newsletterJid,
                            id: child.attrs.id || child.attrs.server_id,
                            server_id: child.attrs.server_id,
                            fromMe: false
                        },
                        message: messageProto,
                        messageTimestamp: child.attrs.t ? +child.attrs.t : undefined
                    }).toJSON();
                    const views = getBinaryNodeChild(child, 'views_count')?.attrs?.count;
                    if (views != null) {
                        fullMessage.views = Number(views);
                    }
                    messages.push(fullMessage);
                }
                catch (error) {
                    logger.error({ error }, 'Failed to decode newsletter message');
                }
            }
            return messages;
        },
        /**
         * View counts of a channel's latest posts (kind 'post') or statuses (kind 'status'),
         * as the admin sees them. Same two queries as WhatsApp Web: the list, then
         * <message_updates> / <status_updates> on the channel for fresher counters.
         */
        newsletterFetchViews: async (jid, { kind = 'post', count = 50 } = {}) => {
            const statuses = kind === 'status';
            const listTag = statuses ? 'statuses' : 'messages';
            const size = Math.min(Math.max(parseInt(count, 10) || 50, 1), 100).toString();
            const list = await query({
                tag: 'iq',
                attrs: { id: generateMessageTag(), type: 'get', xmlns: 'newsletter', to: S_WHATSAPP_NET },
                content: [{ tag: listTag, attrs: { type: 'jid', jid, count: size, ...(statuses ? { view_role: 'admin' } : {}) } }]
            });
            const items = new Map(parseNewsletterViewItems(getBinaryNodeChild(list, listTag)).map(item => [item.serverId, item]));
            if (items.size) {
                const updatesTag = statuses ? 'status_updates' : 'message_updates';
                const after = (Math.min(...items.keys()) - 1).toString();
                const since = (unixTimestampSeconds() - 30 * 86400).toString();
                try {
                    const updates = await query({
                        tag: 'iq',
                        attrs: { id: generateMessageTag(), type: 'get', xmlns: 'newsletter', to: jid },
                        content: [{ tag: updatesTag, attrs: { count: size, after, ...(statuses ? {} : { since }) } }]
                    });
                    for (const update of parseNewsletterViewItems(getBinaryNodeChild(updates, updatesTag))) {
                        const item = items.get(update.serverId);
                        if (item && update.views != null) {
                            item.views = Math.max(item.views ?? 0, update.views);
                        }
                    }
                }
                catch (error) {
                    logger.warn({ jid, error: error?.message }, `newsletter ${updatesTag} failed, keeping the listed counts`);
                }
            }
            return [...items.values()];
        },
        subscribeNewsletterUpdates: async (jid) => {
            const result = await query({
                tag: 'iq',
                attrs: {
                    id: generateMessageTag(),
                    type: 'set',
                    xmlns: 'newsletter',
                    to: jid
                },
                content: [{ tag: 'live_updates', attrs: {}, content: [] }]
            });
            const liveUpdatesNode = getBinaryNodeChild(result, 'live_updates');
            const duration = liveUpdatesNode?.attrs?.duration;
            return duration ? { duration: duration } : null;
        },
        newsletterAdminCount: async (jid) => {
            const response = await executeWMexQuery({ newsletter_id: jid }, QueryIds.ADMIN_COUNT, XWAPaths.xwa2_newsletter_admin_count);
            return response.admin_count;
        },
        newsletterChangeOwner: async (jid, newOwnerJid) => {
            await executeWMexQuery({ newsletter_id: jid, user_id: newOwnerJid }, QueryIds.CHANGE_OWNER, XWAPaths.xwa2_newsletter_change_owner);
        },
        newsletterDemote: async (jid, userJid) => {
            await executeWMexQuery({ newsletter_id: jid, user_id: userJid }, QueryIds.DEMOTE, XWAPaths.xwa2_newsletter_demote);
        },
        newsletterDelete: async (jid) => {
            await executeWMexQuery({ newsletter_id: jid }, QueryIds.DELETE, XWAPaths.xwa2_newsletter_delete_v2);
        }
    };
};
