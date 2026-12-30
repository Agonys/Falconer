import { getLayout } from '@renderer/definitions/layouts';
import { getViewAfterModeSwitch } from '@renderer/definitions/views';
import { readGameVocation } from '@renderer/game/vocations';
import type { Character } from '@renderer/types/character';
import type { PartyMember } from '@renderer/types/partyMember';
import type { Slot } from '@renderer/types/slot';
import { Logger } from '@renderer/utils/Logger';
import { switchTiming } from '@renderer/utils/SwitchTiming';
import type { SheetMonster } from '@shared/views/CharacterSheet';
import type { SiteAccount } from '@shared/views/GameViewAccount';
import type { InGameCharacter } from '@shared/views/GameViewCharacter';
import type { LootRarity } from '@shared/views/HuntSummary';
import type {
  CharacterLayouts,
  OwnCharacterLayouts,
  WindowPlace,
} from '@shared/workspace/CharacterLayouts';
import type { LayoutId } from '@shared/workspace/layoutIds';
import type { MarketFavorites } from '@shared/workspace/MarketFavorites';
import type { MarketSpots } from '@shared/workspace/MarketSpots';
import {
  MAX_TRACKED_MONSTERS,
  slotListKey,
  type TrackedMonsters,
} from '@shared/workspace/TrackedMonsters';
import { SLOT_IDS } from '@shared/workspace/tileOrder';
import type { WorkspacePreferences } from '@shared/workspace/WorkspacePreferences';
import { resetScreenPages } from './resetScreenPages';

/** A character that just entered the game from the slot's site page: the game fills in the rest. */
function createEnteredCharacter(slotId: string, name: string): Character {
  return {
    id: `character-${slotId}`,
    name,
    vocation: 'None',
    level: null,
    isPartyLeader: false,
    activity: '',
    place: '',
    mode: 'regular',
    viewId: 'game',
    experiencePerHour: null,
    profitPerHour: null,
    wastePerHour: null,
    sessionMinutes: null,
  };
}

/** The four slots at start: each loads the site's page, and nothing is known until it says. */
export function createEmptySlots(): Slot[] {
  return SLOT_IDS.map((slotId) => ({
    id: slotId,
    character: null,
    isLoggedIn: false,
    rememberedName: null,
    characterNames: [],
  }));
}

/** What Ctrl+` goes back to after Ctrl+1–4. */
interface LayoutToReturnTo {
  layoutId: LayoutId;
  paneSlotIds: string[];
}

/** Off until static layout is a preconfigured layout of ours: its switch is disabled. */
const IS_STATIC_LAYOUT_AVAILABLE = false;

/**
 * The four slots, which of them the panes show, which one has the focus, and what each shows.
 * The tile order only changes when the player drags a tile; picking a character changes what a
 * pane shows, never the tiles (docs/layout.md).
 */
export class Workspace {
  /** In tile order. Always four: a slot with no character shows the site's page. */
  slots = $state<Slot[]>([]);

  /** The slot each pane shows, pane by pane: always in tile order, so tile 2 is pane 2 in 2×2. */
  paneSlotIds = $state<string[]>([]);

  layoutId = $state<LayoutId>('single');

  focusedSlotId = $state('');

  /** What each slot's game page last said, for the slots in the game (`showInGameCharacter`). */
  inGame = $state<Record<string, InGameCharacter>>({});
  /** Each slot's portrait as its game page drew it (a PNG data URL), until another character enters. */
  portraits = $state<Record<string, string>>({});
  /** Whose portrait each slot holds; null when it came before the page said who's in the game. */
  private portraitNames: Record<string, string | null> = {};

  /** Only the player collapses the rail; no layout does it for them. */
  isRailCollapsed = $state(false);
  // Replaced whole, and plain: it is copied to main as it is.
  characterLayouts = $state.raw<CharacterLayouts>({});
  ownCharacterLayouts = $state.raw<OwnCharacterLayouts>({});
  isCharacterLayoutSynced = $state(false);
  isEquipmentSideBySide = $state(false);
  isCharacterLayoutLocked = $state(false);
  staticLayoutCharacterIds = $state.raw<string[]>([]);
  trackedMonsters = $state.raw<TrackedMonsters>({});
  /** Written by `marketPages`, which keeps the Market screen's place here between starts. */
  marketSpots = $state.raw<MarketSpots>({});
  /** Written by `marketPages` when the player stars an item. */
  marketFavorites = $state.raw<MarketFavorites>({});
  notableRarity = $state<LootRarity>('rare');
  /**
   * The Insight page shown in place of the panes (the rail's Insight group), or null for the
   * panes. The game pages stay loaded and hidden behind it.
   */
  insightViewId = $state<string | null>(null);

  /** Set while one slot is shown full size (Ctrl+1–4): the layout Ctrl+` brings back. */
  layoutToReturnTo = $state<LayoutToReturnTo | null>(null);

  /** Bumped by `requestKeyboard`: the keyboard goes to the focused pane again (`syncKeyboard`). */
  keyboardRequests = $state(0);

  /** Starts in one pane, showing and focusing the first slot. */
  constructor(slots: Slot[]) {
    this.slots = slots;
    this.paneSlotIds = [slots[0].id];
    this.focusedSlotId = slots[0].id;
  }

  /**
   * What's remembered between starts (A8): read by the window's save effect. Full size is only
   * for now: the layout it came from is the one remembered.
   */
  get preferences(): WorkspacePreferences {
    const layoutId = this.layoutToReturnTo?.layoutId ?? this.layoutId;

    return {
      layoutId,
      isRailCollapsed: this.isRailCollapsed,
      tileOrder: this.slots.map((slot) => slot.id),
      characterLayouts: this.characterLayouts,
      ownCharacterLayouts: this.ownCharacterLayouts,
      isCharacterLayoutSynced: this.isCharacterLayoutSynced,
      isEquipmentSideBySide: this.isEquipmentSideBySide,
      isCharacterLayoutLocked: this.isCharacterLayoutLocked,
      staticLayoutCharacterIds: this.staticLayoutCharacterIds,
      trackedMonsters: this.trackedMonsters,
      notableRarity: this.notableRarity,
      marketSpots: this.marketSpots,
      marketFavorites: this.marketFavorites,
    };
  }

  get isFullSize(): boolean {
    return this.layoutToReturnTo !== null;
  }

  /**
   * Puts back what was remembered, before the window first draws. The tiles first, so the panes
   * fill in that order and tile 1 has the focus.
   */
  restore(preferences: WorkspacePreferences): void {
    this.restoreTileOrder(preferences.tileOrder);
    this.setLayout(preferences.layoutId);
    this.isRailCollapsed = preferences.isRailCollapsed;
    this.characterLayouts = preferences.characterLayouts;
    this.ownCharacterLayouts = preferences.ownCharacterLayouts;
    this.isCharacterLayoutSynced = preferences.isCharacterLayoutSynced;
    this.isEquipmentSideBySide = preferences.isEquipmentSideBySide;
    this.isCharacterLayoutLocked = preferences.isCharacterLayoutLocked;
    this.staticLayoutCharacterIds = preferences.staticLayoutCharacterIds;
    this.trackedMonsters = preferences.trackedMonsters;
    this.notableRarity = preferences.notableRarity;
    this.marketSpots = preferences.marketSpots;
    this.marketFavorites = preferences.marketFavorites;
    Logger.info('workspace restored', preferences);
  }

  /** Slots the order doesn't name keep their place after the ones it does. */
  private restoreTileOrder(tileOrder: string[]): void {
    const tileIndex = (slot: Slot): number => {
      const index = tileOrder.indexOf(slot.id);

      return index < 0 ? tileOrder.length : index;
    };
    this.slots = [...this.slots].sort((first, second) => tileIndex(first) - tileIndex(second));
    this.paneSlotIds = [this.slots[0].id];
    this.focusedSlotId = this.slots[0].id;
  }

  get paneCount(): number {
    return getLayout(this.layoutId).paneCount;
  }

  get isSplit(): boolean {
    return this.paneCount > 1;
  }

  get isRailExpanded(): boolean {
    return !this.isRailCollapsed;
  }

  get paneSlots(): Slot[] {
    return this.paneSlotIds.map((slotId) => this.getSlot(slotId));
  }

  /**
   * The slots whose pane exists, in tile order: those on screen, and every minimal character's,
   * whose screen waits hidden so switching to it shows it at once.
   */
  get mountedSlots(): Slot[] {
    return this.slots.filter(
      (slot) => this.isOnScreen(slot.id) || slot.character?.mode === 'minimal',
    );
  }

  /** The slots whose character is in minimal mode, in tile order, on screen or not. */
  get minimalSlotIds(): string[] {
    return this.slots.filter((slot) => slot.character?.mode === 'minimal').map(({ id }) => id);
  }

  get focusedSlot(): Slot {
    return this.getSlot(this.focusedSlotId);
  }

  /**
   * The slot shown as selected: the focused one, but none while an Insight page is open, since
   * it's about every character. The focus itself stays, for going back.
   */
  get selectedSlotId(): string | null {
    return this.insightViewId === null ? this.focusedSlotId : null;
  }

  /** Null while the focused slot is on its sign-in page. */
  get focusedCharacter(): Character | null {
    return this.focusedSlot.character;
  }

  /** Signed-in characters, in tile order. */
  get characters(): Character[] {
    return this.slots.flatMap((slot) => (slot.character ? [slot.character] : []));
  }

  /**
   * The rail's party list: the game's own party (the focused slot's, else the first in the
   * game's), or that character alone when solo. Empty while nobody is in the game.
   */
  get partyMembers(): PartyMember[] {
    const focusedName = this.focusedCharacter?.name;
    const slotId = this.inGame[this.focusedSlotId]
      ? this.focusedSlotId
      : Object.keys(this.inGame)[0];
    if (!slotId) return [];

    const inGame = this.inGame[slotId];
    const members = inGame.party ?? [
      {
        id: 0,
        name: inGame.name,
        level: inGame.level ?? 0,
        vocation: inGame.vocation ?? '',
        healthPercent: inGame.healthPercent ?? 0,
        manaPercent: inGame.manaPercent ?? 0,
        damage: 0,
        healing: 0,
        damagePerSecond: 0,
        healingPerSecond: 0,
        staminaMinutes: null,
        spentGold: null,
        isLeader: false,
      },
    ];

    const own = Object.values(this.inGame);

    return members.map((member) => ({
      id: `${member.id}-${member.name}`,
      name: member.name,
      vocation: readGameVocation(member.vocation, member.level),
      level: member.level,
      healthPercent: member.healthPercent,
      manaPercent: member.manaPercent,
      manaShield: own.find(({ name }) => name === member.name)?.manaShield ?? null,
      isLeader: member.isLeader,
      isFocused: this.selectedSlotId !== null && member.name === focusedName,
    }));
  }

  getSlot(slotId: string): Slot {
    const slot = this.slots.find((candidate) => candidate.id === slotId);
    if (!slot) throw new Error(`Unknown slot ${slotId}`);

    return slot;
  }

  getCharacter(characterId: string): Character {
    const character = this.characters.find((candidate) => candidate.id === characterId);
    if (!character) throw new Error(`Unknown character ${characterId}`);

    return character;
  }

  isOnScreen(slotId: string): boolean {
    return this.paneSlotIds.includes(slotId);
  }

  /**
   * Panes that stay keep their slots. A larger layout fills the new panes with slots not on
   * screen, in tile order; a smaller one keeps the focused slot on screen. Picked while a slot is
   * full size, the layout it came from is the same as Ctrl+`; any other leaves full size behind.
   */
  setLayout(layoutId: LayoutId): void {
    this.closeInsight();
    if (this.layoutToReturnTo?.layoutId === layoutId) {
      this.backToLayout();
      return;
    }

    this.layoutToReturnTo = null;
    const paneCount = getLayout(layoutId).paneCount;
    const kept = this.paneSlotIds.slice(0, paneCount);
    if (!kept.includes(this.focusedSlotId)) {
      kept[paneCount - 1] = this.focusedSlotId;
    }

    const unused = this.slots.map((slot) => slot.id).filter((slotId) => !kept.includes(slotId));

    const previousLayoutId = this.layoutId;
    this.showInTileOrder([...kept, ...unused].slice(0, paneCount));
    this.layoutId = layoutId;

    if (layoutId === previousLayoutId) return;

    Logger.info(`layout ${previousLayoutId} → ${layoutId}`, { panes: this.describePanes() });
  }

  /** On screen: takes the focus. Off screen: replaces what the focused pane shows. */
  focusSlot(slotId: string): void {
    this.closeInsight();
    if (slotId === this.focusedSlotId) return;

    switchTiming.start(`${this.focusedSlotId} → ${slotId}`);
    const wasOnScreen = this.isOnScreen(slotId);
    if (!wasOnScreen) {
      const onScreen = this.paneSlotIds.map((shown) =>
        shown === this.focusedSlotId ? slotId : shown,
      );
      this.showInTileOrder(onScreen);
    }

    this.focusedSlotId = slotId;

    const brought = wasOnScreen ? '' : ', brought on screen';
    Logger.info(`focus → ${this.describeSlot(slotId)}${brought}`, { panes: this.describePanes() });
  }

  /**
   * A click on a slot's tile: focuses it, and asks for the keyboard even if it already had the focus
   * (the click itself left the keyboard on the tile).
   */
  pickTile(slotId: string): void {
    this.focusSlot(slotId);
    this.requestKeyboard();
  }

  /** After a click or shortcut that may leave the keyboard off the focused pane, focus unchanged. */
  requestKeyboard(): void {
    this.keyboardRequests += 1;
  }

  /** A click on a layout button: `setLayout`, and the keyboard back to the focused pane. */
  pickLayout(layoutId: LayoutId): void {
    this.setLayout(layoutId);
    this.requestKeyboard();
  }

  /** Same as clicking the Nth tile. */
  focusTile(tileIndex: number): void {
    const slot = this.slots.at(tileIndex);
    if (slot) this.pickTile(slot.id);
  }

  /**
   * Ctrl+Tab: picks the next tile with a logged-in character from the focused one, in tile order
   * and wrapping around (`step` -1: the previous). Nothing with fewer than two of them.
   */
  cycleCharacter(step: 1 | -1): void {
    const isLoggedIn = (slot: Slot): boolean => slot.character !== null && slot.isLoggedIn;
    if (this.slots.filter(isLoggedIn).length < 2) return;

    const count = this.slots.length;
    const from = this.slots.findIndex((slot) => slot.id === this.focusedSlotId);
    for (let distance = 1; distance < count; distance += 1) {
      const slot = this.slots[(from + step * distance + count) % count];
      if (isLoggedIn(slot)) {
        this.pickTile(slot.id);
        return;
      }
    }
  }

  /**
   * Ctrl+1–4: the Nth tile's slot alone, in one pane, focused. The layout it came from is kept
   * for Ctrl+`; another Ctrl+N meanwhile only changes the slot shown.
   */
  showFullSize(tileIndex: number): void {
    const slot = this.slots.at(tileIndex);
    if (!slot) return;

    this.closeInsight();
    this.requestKeyboard();
    const isSameSlot = this.isFullSize && this.paneSlotIds[0] === slot.id;
    if (isSameSlot) return;

    switchTiming.start(`full size → ${slot.id}`);
    this.layoutToReturnTo ??= { layoutId: this.layoutId, paneSlotIds: [...this.paneSlotIds] };
    this.layoutId = 'single';
    this.paneSlotIds = [slot.id];
    this.focusedSlotId = slot.id;
    Logger.info(`full size → ${this.describeSlot(slot.id)}`, {
      returnsTo: this.layoutToReturnTo.layoutId,
    });
  }

  /**
   * Ctrl+`: the layout and panes from before full size. The slot that was full size keeps the
   * focus if it's among them; otherwise the first pane takes it.
   */
  backToLayout(): void {
    this.closeInsight();
    const layoutToReturnTo = this.layoutToReturnTo;
    if (!layoutToReturnTo) return;

    this.layoutToReturnTo = null;
    this.layoutId = layoutToReturnTo.layoutId;
    this.showInTileOrder(layoutToReturnTo.paneSlotIds);
    if (!this.isOnScreen(this.focusedSlotId)) this.focusedSlotId = this.paneSlotIds[0];
    Logger.info(`back to ${this.layoutId}`, { panes: this.describePanes() });
  }

  /**
   * Swaps two tiles (tile drag), and the panes showing them swap too. If only one of them is on
   * screen, its pane now shows the other. The focus stays on the same pane.
   */
  swapSlots(firstSlotId: string, secondSlotId: string): void {
    const firstTile = this.slots.findIndex((slot) => slot.id === firstSlotId);
    const secondTile = this.slots.findIndex((slot) => slot.id === secondSlotId);
    if (firstTile < 0 || secondTile < 0 || firstTile === secondTile) {
      Logger.warn('swap ignored', { firstSlotId, secondSlotId });
      return;
    }

    const slots = [...this.slots];
    [slots[firstTile], slots[secondTile]] = [slots[secondTile], slots[firstTile]];
    this.slots = slots;

    const focusedPane = this.paneSlotIds.indexOf(this.focusedSlotId);

    const swap = (slotId: string): string => {
      if (slotId === firstSlotId) return secondSlotId;
      if (slotId === secondSlotId) return firstSlotId;

      return slotId;
    };
    this.showInTileOrder(this.paneSlotIds.map(swap));
    this.focusedSlotId = this.paneSlotIds[focusedPane];
    // The layout to go back to shows the swap too.
    if (this.layoutToReturnTo) {
      this.layoutToReturnTo = {
        layoutId: this.layoutToReturnTo.layoutId,
        paneSlotIds: this.sortInTileOrder(this.layoutToReturnTo.paneSlotIds.map(swap)),
      };
    }

    Logger.info(`swapped ${this.describeSlot(firstSlotId)} ⇄ ${this.describeSlot(secondSlotId)}`, {
      tiles: this.slots.map((slot) => slot.id),
      panes: this.describePanes(),
    });
  }

  /** "slot-2 (Brynja)", or "slot-4 (no character)": what a log line needs to be read later. */
  private describeSlot(slotId: string): string {
    const slot = this.slots.find((candidate) => candidate.id === slotId);
    const name = slot?.character?.name ?? slot?.rememberedName ?? 'no character';

    return `${slotId} (${name})`;
  }

  private describePanes(): string[] {
    return this.paneSlotIds.map((slotId) => this.describeSlot(slotId));
  }

  /** Panes show their slots in the same order as the tiles. */
  private showInTileOrder(slotIds: string[]): void {
    this.paneSlotIds = this.sortInTileOrder(slotIds);
  }

  private sortInTileOrder(slotIds: string[]): string[] {
    const tileIndex = (slotId: string): number =>
      this.slots.findIndex((slot) => slot.id === slotId);

    return [...slotIds].sort((first, second) => tileIndex(first) - tileIndex(second));
  }

  /** The game page drew the character, on entering or after an outfit change. */
  showPortrait(slotId: string, portrait: string): void {
    this.portraits[slotId] = portrait;
    this.portraitNames[slotId] = this.inGame[slotId]?.name ?? null;
  }

  /**
   * The slot's game page says who is in the game and how they are: its tile shows that. Leaving
   * keeps the last name shown, as the tile still stands for that account.
   */
  showInGameCharacter(slotId: string, inGame: InGameCharacter | null): void {
    const wasInGame = this.inGame[slotId];
    if (!inGame) {
      if (wasInGame) Logger.info(`${slotId}: ${wasInGame.name} left the game`);
      delete this.inGame[slotId];
      return;
    }

    this.inGame[slotId] = inGame;
    if (!wasInGame || wasInGame.name !== inGame.name) {
      Logger.info(`${slotId}: in game as ${inGame.name}`);
      // Someone else: their portrait comes once their page draws it. The same character back keeps it.
      const holder = this.portraitNames[slotId];
      if (holder === null) this.portraitNames[slotId] = inGame.name;
      else if (holder !== inGame.name) delete this.portraits[slotId];
    }

    const slot = this.getSlot(slotId);
    // Played from the site's page: the slot now has a character, on the same native view.
    slot.character ??= createEnteredCharacter(slotId, inGame.name);
    const { character } = slot;

    character.name = inGame.name;
    this.adoptSlotList(slotId, inGame.name);
    character.level = inGame.level ?? character.level;
    character.vocation = readGameVocation(inGame.vocation, character.level);
    character.isPartyLeader = inGame.isPartyLeader;
    const inTown = inGame.isInCity ? 'In town' : '';
    character.activity = inGame.huntName ? 'Hunting' : inGame.boss ? 'Fighting' : inTown;
    character.place = inGame.huntName ?? inGame.boss?.name ?? '';
    slot.rememberedName = inGame.name;
    slot.isLoggedIn = true;
  }

  /**
   * The slot's page is on the site's character list (its last character is shown until one
   * enters the game), or on its login page (signed out: the name is no longer shown).
   */
  showAccount(slotId: string, account: SiteAccount | null): void {
    const slot = this.getSlot(slotId);
    slot.isLoggedIn = account !== null;
    slot.characterNames = account?.characterNames ?? [];
    if (account?.lastPlayedName) slot.rememberedName = account.lastPlayedName;
    Logger.info(
      account
        ? `${slotId}: logged in, last played ${account.lastPlayedName ?? 'nobody'}`
        : `${slotId}: signed out`,
    );
  }

  /**
   * A signed-in slot on the site's character list goes straight to minimal mode with the account's
   * character `name`: the character exists here before any game page entered. No-op when the slot
   * already has one (its own mode button is used then).
   */
  startMinimal(slotId: string, name: string): boolean {
    const slot = this.getSlot(slotId);
    if (slot.character || !slot.isLoggedIn) return false;

    const character = createEnteredCharacter(slotId, name);
    character.mode = 'minimal';
    character.viewId = getViewAfterModeSwitch(character.viewId, 'minimal');
    slot.character = character;
    slot.rememberedName = name;
    this.adoptSlotList(slotId, name);
    Logger.info(`${name}: minimal mode, straight from the character list`);

    return true;
  }

  /**
   * The slot's minimal character becomes the account's character `name`, on the same screen. The
   * caller connects it: the game logs the other one off.
   */
  switchCharacter(slotId: string, name: string): boolean {
    const slot = this.getSlot(slotId);
    const previous = slot.character;
    if (previous?.mode !== 'minimal' || previous.name === name) return false;

    const character = createEnteredCharacter(slotId, name);
    character.mode = 'minimal';
    character.viewId = previous.viewId;
    slot.character = character;
    slot.rememberedName = name;
    delete this.portraits[slotId];
    this.adoptSlotList(slotId, name);
    resetScreenPages(character);
    Logger.info(`${slotId}: ${previous.name} → ${name}`);

    return true;
  }

  /** The character logged out: the slot is signed in with nobody in game, on the site's list. */
  leaveCharacter(slotId: string): void {
    const slot = this.getSlot(slotId);
    if (!slot.character) return;

    Logger.info(`${slotId}: ${slot.character.name} logged out`);
    slot.character = null;
    delete this.inGame[slotId];
    delete this.portraits[slotId];
  }

  /** The window loaded again while main's socket holds this slot's character in minimal mode. */
  restoreMinimal(slotId: string, name: string): void {
    const slot = this.getSlot(slotId);
    if (slot.character?.mode === 'minimal') return;
    if (slot.character) {
      this.toggleMode(slot.character.id);
      return;
    }

    slot.isLoggedIn = true;
    this.startMinimal(slotId, name);
  }

  toggleMode(characterId: string): void {
    const character = this.getCharacter(characterId);
    const nextMode = character.mode === 'regular' ? 'minimal' : 'regular';

    const previousViewId = character.viewId;
    character.mode = nextMode;
    character.viewId = getViewAfterModeSwitch(character.viewId, nextMode);
    if (nextMode === 'minimal') resetScreenPages(character);

    Logger.info(`${character.name}: ${nextMode} mode`, {
      view: `${previousViewId} → ${character.viewId}`,
    });
  }

  /** The rail's Game group: what the character's pane shows, back from an Insight page. */
  openView(characterId: string, viewId: string): void {
    this.closeInsight();
    const character = this.getCharacter(characterId);
    if (character.viewId === viewId) return;

    Logger.info(`${character.name}: view ${character.viewId} → ${viewId}`);
    character.viewId = viewId;
  }

  /** The rail's Insight group: its page in place of the panes. */
  openInsight(viewId: string): void {
    if (this.insightViewId === viewId) return;

    Logger.info(`Insight: ${this.insightViewId ?? 'panes'} → ${viewId}`);
    this.insightViewId = viewId;
  }

  /** Back to the panes, as they were. */
  closeInsight(): void {
    if (this.insightViewId === null) return;

    Logger.info(`Insight: ${this.insightViewId} closed, back to the panes`);
    this.insightViewId = null;
  }

  /** The Character screen's layouts, one per grid width, as `characterName` shows them. */
  layoutsOf(characterName: string): CharacterLayouts {
    const hasOwn =
      !this.isCharacterLayoutSynced && Object.hasOwn(this.ownCharacterLayouts, characterName);

    return hasOwn ? this.ownCharacterLayouts[characterName] : this.characterLayouts;
  }

  /** Where the player put the Character screen's windows, on a grid this many columns wide. */
  saveCharacterLayout(
    characterName: string,
    columns: number,
    places: Record<string, WindowPlace>,
  ): void {
    const layouts = this.layoutsOf(characterName);
    const layout = { ...layouts[columns], ...places };
    this.writeLayouts(characterName, { ...layouts, [columns]: layout });
  }

  /** With sync off the change is the character's alone, from a copy of what it showed. */
  private writeLayouts(characterName: string, layouts: CharacterLayouts): void {
    if (this.isCharacterLayoutSynced) {
      this.characterLayouts = layouts;
      return;
    }

    this.ownCharacterLayouts = { ...this.ownCharacterLayouts, [characterName]: layouts };
  }

  /** Sync on: this character's layout becomes everyone's, and the others' own are dropped. */
  syncCharacterLayouts(characterName: string): void {
    this.characterLayouts = this.layoutsOf(characterName);
    this.ownCharacterLayouts = {};
    this.isCharacterLayoutSynced = true;
    Logger.info(`Character layout: synced, from ${characterName}`);
  }

  /** Sync off: each character starts from the shared layout and changes its own. */
  unsyncCharacterLayouts(): void {
    this.isCharacterLayoutSynced = false;
    Logger.info('Character layout: each character has its own');
  }

  /** Adds nothing past the limit, or a monster the character already tracks. */
  trackMonster(characterName: string, monster: SheetMonster): void {
    const tracked = this.trackedMonsters[characterName] ?? [];
    if (tracked.length >= MAX_TRACKED_MONSTERS) return;
    if (tracked.some(({ id }) => id === monster.id)) return;

    const added = { ...monster, isFavourite: false };
    this.trackedMonsters = { ...this.trackedMonsters, [characterName]: [...tracked, added] };
  }

  untrackMonster(characterName: string, monsterId: string): void {
    const tracked = this.trackedMonsters[characterName] ?? [];
    const kept = tracked.filter(({ id }) => id !== monsterId);
    this.trackedMonsters = { ...this.trackedMonsters, [characterName]: kept };
  }

  toggleFavouriteMonster(characterName: string, monsterId: string): void {
    const tracked = this.trackedMonsters[characterName] ?? [];
    const changed = tracked.map((monster) =>
      monster.id === monsterId ? { ...monster, isFavourite: !monster.isFavourite } : monster,
    );
    this.trackedMonsters = { ...this.trackedMonsters, [characterName]: changed };
  }

  /**
   * A list kept by slot, from before they were kept by name, goes to the first character seen in
   * that slot that has none of its own; until then it stays as it is.
   */
  private adoptSlotList(slotId: string, characterName: string): void {
    const key = slotListKey(slotId);
    const { [key]: list, ...others } = this.trackedMonsters;
    if (!list || others[characterName]) return;

    this.trackedMonsters = { ...others, [characterName]: list };
    Logger.info(`${characterName}: takes the monsters tracked in ${slotId}`);
  }

  toggleEquipmentSideBySide(): void {
    this.isEquipmentSideBySide = !this.isEquipmentSideBySide;
  }

  toggleCharacterLayoutLock(): void {
    this.isCharacterLayoutLocked = !this.isCharacterLayoutLocked;
  }

  /** A saved choice is kept, and obeyed again once static layout can be switched. */
  hasStaticLayout(characterId: string): boolean {
    return IS_STATIC_LAYOUT_AVAILABLE && this.staticLayoutCharacterIds.includes(characterId);
  }

  toggleStaticLayout(characterId: string): void {
    const others = this.staticLayoutCharacterIds.filter((id) => id !== characterId);
    const isOn = others.length < this.staticLayoutCharacterIds.length;
    this.staticLayoutCharacterIds = isOn ? others : [...others, characterId];
  }

  resetCharacterLayout(characterName: string, columns: number): void {
    const { [columns]: _dropped, ...others } = this.layoutsOf(characterName);
    this.writeLayouts(characterName, others);
  }

  toggleRailCollapsed(): void {
    this.isRailCollapsed = !this.isRailCollapsed;
    Logger.info(this.isRailCollapsed ? 'rail collapsed' : 'rail expanded');
  }
}

export const workspace = new Workspace(createEmptySlots());
