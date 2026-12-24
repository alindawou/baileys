// Status audience (close friends and custom lists), ported from WhiskeySockets/Baileys 03147bf951.
import { proto } from '../../WAProto/index.js';
import { HttpError } from '../Addon/index.js';
import { jidNormalizedUser } from '../WABinary/index.js';
const { AudienceType } = proto.ContextInfo.StatusAudienceMetadata;
const { StatusDistributionMode } = proto.SyncActionValue.StatusPrivacyAction;
/**
 * Builds the mark that shows viewers which list a status was shared with. `sendMessage()` does this for you when
 * you set `statusAudience`.
 * @param audience `{ name?, emoji? }`: the list's name and emoji (viewers see "Close friends" and a star without them)
 */
export const getStatusAudienceMetadata = ({ name, emoji } = {}) => ({
    // WAWebStatusCustomListUtils.toStatusAudienceMetadata: also for the close friends list
    audienceType: AudienceType.CUSTOM_LIST,
    listName: name || undefined,
    listEmoji: emoji || undefined
});
/**
 * Checks a status audience setting before it is saved, and removes device numbers and duplicates from its JIDs.
 * `updateStatusAudience()` does this for you.
 * @throws HttpError 400 if `mode` is missing or unknown, a list has no `listId`, or no list is selected for a list mode
 */
export const normalizeStatusAudienceSetting = (setting) => {
    const cleanJids = (jids) => [...new Set((jids ?? []).map(jid => jidNormalizedUser(jid)).filter(Boolean))];
    const action = proto.SyncActionValue.StatusPrivacyAction.fromObject({ ...setting });
    const { mode } = action;
    if (typeof mode !== 'number' || !(mode in StatusDistributionMode)) {
        throw new HttpError('A status audience needs a valid mode', { statusCode: 400 });
    }
    if (action.customLists.some(list => !list.listId)) {
        throw new HttpError('Every custom list needs a listId', { statusCode: 400 });
    }
    const usesList = mode === StatusDistributionMode.CUSTOM_LIST || mode === StatusDistributionMode.CLOSE_FRIENDS;
    if (usesList && !action.customLists.some(list => list.isSelected)) {
        throw new HttpError('Select a custom list with isSelected to use this mode', { statusCode: 400 });
    }
    action.userJid = cleanJids(action.userJid);
    action.customLists = action.customLists.map(list => proto.SyncActionValue.StatusPrivacyAction.CustomList.fromObject({ ...list, userJid: cleanJids(list.userJid) }));
    return action;
};
