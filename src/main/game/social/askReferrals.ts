import { readReferralSummary } from '@core/social/readReferralSummary';
import type { CallApi } from '@main/game/createSiteAccess';
import { Logger } from '@main/logging/Logger';
import type { ReferralsView } from '@shared/views/Referrals';

const REFERRALS_PATH = '/api/referrals';
/** The game builds the link itself, from the character's name. */
const INVITE_LINK_PREFIX = 'https://huntera.com.br/?r=';

/** One call, as the game's "Invite friends" window makes; null when it couldn't be read. */
export async function askReferrals(
  callApi: CallApi,
  characterName: string,
): Promise<ReferralsView | null> {
  try {
    const { status, body } = await callApi('GET', REFERRALS_PATH);
    const summary = status === 200 ? readReferralSummary(body) : null;
    if (!summary) {
      Logger.warn(`own ${characterName}: referrals not read (HTTP ${status})`);

      return null;
    }
    const code = encodeURIComponent(characterName.replace(/ /g, '_'));

    return { link: `${INVITE_LINK_PREFIX}${code}`, ...summary };
  } catch (error) {
    Logger.warn(`own ${characterName}: referrals not asked`, error);

    return null;
  }
}
