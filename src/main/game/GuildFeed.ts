import { createGuildMessage } from '@core/guild/createGuildMessage';
import { describeLogEntry } from '@core/guild/describeLogEntry';
import type { GuildAction } from '@core/guild/GuildAction';
import type { GameMessage } from '@core/protocol/messageTypes';
import type { SessionState } from '@core/session/SessionState';
import type { GuildView } from '@shared/views/Guild';
import { toGuildSummary } from './toGuildSummary';

/** The parts of the session the Guild screen is made of: a new one means a new view. */
function pickSources(state: SessionState): unknown[] {
  const { guild, guildLog, guildChat, guildNotice, guildBonusPercent } = state;

  return [guild !== null, guild?.details, guildLog, guildChat, guildNotice, guildBonusPercent];
}

/** What the Guild screen is told of one character, over its own socket. */
export class GuildFeed {
  private current: GuildView | null = null;
  private sources: unknown[] = [];

  constructor(
    private readonly ownName: string,
    private readonly onView: (view: GuildView | null) => void,
  ) {}

  get view(): GuildView | null {
    return this.current;
  }

  /** Every message comes by here: nothing is built while the guild stayed the same. */
  follow(state: SessionState): void {
    if (!state.isGuildKnown) return;

    const sources = pickSources(state);
    if (this.current && sources.every((source, index) => source === this.sources[index])) return;

    const { guild, guildLog, guildChat, guildNotice, guildBonusPercent } = state;
    const details = guild?.details;
    const view: GuildView = {
      isInGuild: guild !== null,
      guild: details ? toGuildSummary(details, this.ownName, guildBonusPercent) : null,
      log: guildLog?.map((entry) => ({ at: entry.at, text: describeLogEntry(entry) })) ?? null,
      chat: guildChat,
      notice: guildNotice,
    };
    // Kept once built: one that throws is built again at the next message.
    this.sources = sources;
    this.current = view;
    this.onView(view);
  }

  /** The message a click sends; null when the guild or the rank doesn't allow it any more. */
  createMessage(state: SessionState, action: GuildAction): GameMessage | null {
    const details = state.guild?.details;

    return details ? createGuildMessage(details, this.ownName, action) : null;
  }

  /** The socket closed. */
  end(): void {
    if (!this.current) return;

    this.current = null;
    this.onView(null);
  }
}
