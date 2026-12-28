import type { HuntReturn, SessionState } from '@core/session/SessionState';
import type { DropSink } from '@main/drops/DropSink';
import { killRates } from '@main/killRates/KillRateKeeper';
import { Logger } from '@main/logging/Logger';
import type { InGameCharacter } from '@shared/views/GameViewCharacter';
import { cyclopediaCatalog } from './CyclopediaCatalog';
import { toInGameCharacter } from './toInGameCharacter';

const MIN_REPORT_INTERVAL_MS = 250;
/** The game answers "leave hunt" with its countdown within a moment; a later one is not ours. */
const LEAVE_ANSWER_MS = 3000;

export type CharacterListener = (character: InGameCharacter | null) => void;
/** Each "… heading back to the city" line, with who got it and the hunt they were on. */
export type HuntReturnListener = (
  line: HuntReturn,
  characterName: string,
  huntName: string | null,
) => void;

/** A character has a daily reward to claim: once for each offer the game sends. */
export type DailyRewardListener = (characterName: string) => void;

/** Entering, leaving and party changes; not every hit point. */
function logChanges(
  name: string,
  before: InGameCharacter | null,
  after: InGameCharacter | null,
): void {
  if (after && before?.name !== after.name) Logger.info(`${name}: in game as ${after.name}`);

  const partyBefore = before?.party?.length ?? 0;
  const partyAfter = after?.party?.length ?? 0;
  if (after && partyBefore !== partyAfter) {
    Logger.info(
      `${name}: party of ${partyAfter}`,
      after.party?.map((member) => member.name),
    );
  }

  const placeBefore = before?.huntName ?? (before?.isInCity ? 'the city' : null);
  const placeAfter = after?.huntName ?? (after?.isInCity ? 'the city' : null);
  if (after && placeBefore !== placeAfter)
    Logger.info(`${name}: now in ${placeAfter ?? 'an unknown place'}`);
}

/**
 * What one message source's sessions tell the window: the character on the tile, a few times a
 * second at most (leaving at once), each hunt return and its loot. The page's socket (`followCharacter`)
 * and our own (`own/OwnConnection`) each have one.
 */
export class CharacterReporter {
  private lastSent: InGameCharacter | null = null;
  private lastMessage = 'null';
  private lastSentAt = 0;
  private trailing: NodeJS.Timeout | null = null;
  private leaveAskedAt = 0;
  private leaves = 0;

  constructor(
    private readonly name: string,
    private readonly onCharacter: CharacterListener,
    private readonly onHuntReturn: HuntReturnListener,
    private readonly drops?: DropSink,
    private readonly onDailyReward?: DailyRewardListener,
  ) {}

  /** For a new entry's `GameSession`: its every change. */
  followSession(): (state: SessionState) => void {
    let lastReturn: HuntReturn | null = null;

    let lastCyclopedia: SessionState['cyclopedia'] = null;
    let lastNpc: SessionState['itemValues']['npc'] | null = null;
    let lastAuction: SessionState['itemValues']['auction'] | null = null;
    let lastRequirements: SessionState['itemRequirements'] | null = null;

    const followDrops = this.followDrops();
    let hasToldOfReward = false;

    return (state) => {
      followDrops(state);
      killRates.hear(state);
      // The offer can come before the character's name: told once both are known.
      if (!state.dailyReward) hasToldOfReward = false;
      else if (!hasToldOfReward && state.player.name) {
        hasToldOfReward = true;
        this.onDailyReward?.(state.player.name);
      }
      if (state.itemRequirements !== lastRequirements) {
        lastRequirements = state.itemRequirements;
        cyclopediaCatalog.keepRequirements(lastRequirements);
      }
      if (state.cyclopedia && state.cyclopedia !== lastCyclopedia) {
        lastCyclopedia = state.cyclopedia;
        cyclopediaCatalog.keep(lastCyclopedia);
      }
      const { npc, auction } = state.itemValues;
      if (npc !== lastNpc || auction !== lastAuction) {
        lastNpc = npc;
        lastAuction = auction;
        cyclopediaCatalog.keepValues(state.itemValues);
      }
      this.report(toInGameCharacter(state));
      if (state.huntReturn === lastReturn) return;

      lastReturn = state.huntReturn;
      if (lastReturn && state.player.name) {
        const huntName = state.scenarioId
          ? (state.huntNames[state.scenarioId] ?? state.scenarioId)
          : null;
        Logger.info(`${this.name}: heading back`, {
          ...lastReturn,
          character: state.player.name,
          huntName,
        });
        this.onHuntReturn(lastReturn, state.player.name, huntName);
      }
    };
  }

  /** Each new hunt and each new stack of one entry, once. */
  private followDrops(): (state: SessionState) => void {
    let lastHunt: number | null = null;
    let lastDrop: SessionState['lastDrop'] = null;

    return (state) => {
      const { name } = state.player;
      if (!name || !this.drops) return;

      const huntStartedAt = state.hunt?.serverStartedAt ?? null;
      if (huntStartedAt !== null && huntStartedAt !== lastHunt) {
        lastHunt = huntStartedAt;
        this.drops.startHunt(name, huntStartedAt);
      }
      if (huntStartedAt !== null) {
        this.drops.heard(name, huntStartedAt, state.hunt?.endedAt === null);
      }
      if (state.lastDrop && state.lastDrop !== lastDrop) {
        lastDrop = state.lastDrop;
        this.drops.add(name, lastDrop, state);
      }
    };
  }

  /** The player clicked "Leave hunt" here (the page sent `leave-hunt`). */
  askedToLeave(): void {
    this.leaveAskedAt = Date.now();
  }

  /**
   * The countdown to the city started (`hunt-leave-pending`). Right after the player asked, it is
   * their own leave: the server tells the one who leaves no line, so this is the only word of it.
   */
  leavePending(): void {
    const character = this.lastSent;
    const isAnswer = Date.now() - this.leaveAskedAt <= LEAVE_ANSWER_MS;
    this.leaveAskedAt = 0;
    if (!character || !isAnswer) return;

    this.leaves += 1;
    const line: HuntReturn = {
      reason: 'youLeft',
      name: character.name,
      text: 'Leave hunt, asked here',
      count: this.leaves,
    };
    const huntName = character.huntName ?? null;
    Logger.info(`${this.name}: heading back`, { ...line, character: character.name, huntName });
    this.onHuntReturn(line, character.name, huntName);
  }

  /** The entry ended: nobody in the game here. */
  leave(): void {
    this.report(null);
  }

  // A fight changes the vitals many times a second; the window needs a few. Leaving is at once.
  private report(character: InGameCharacter | null): void {
    if (this.trailing) clearTimeout(this.trailing);
    this.trailing = null;
    const wait = this.lastSentAt + MIN_REPORT_INTERVAL_MS - Date.now();
    if (!character || wait <= 0) {
      this.send(character);
      return;
    }

    this.trailing = setTimeout(() => this.send(character), wait);
  }

  private send(character: InGameCharacter | null): void {
    const message = JSON.stringify(character);
    if (message === this.lastMessage) return;

    logChanges(this.name, this.lastSent, character);
    this.lastSent = character;
    this.lastMessage = message;
    this.lastSentAt = Date.now();
    this.onCharacter(character);
  }
}
