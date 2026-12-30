<script lang="ts">
  import LocateFixed from '@lucide/svelte/icons/locate-fixed';
  import Minus from '@lucide/svelte/icons/minus';
  import Plus from '@lucide/svelte/icons/plus';
  import DispatchButton from '@renderer/screens/character/DispatchButton.svelte';
  import DispatchDialog from '@renderer/screens/character/DispatchDialog.svelte';
  import LoadingPanel from '@renderer/screens/loading/LoadingPanel.svelte';
  import { changelogStore } from '@renderer/stores/changelog.svelte';
  import { dispatchLoot } from '@renderer/stores/dispatchLoot.svelte';
  import { keyBindings } from '@renderer/stores/keyBindings.svelte';
  import { mapCameras } from '@renderer/stores/mapCameras';
  import { mapOverlays } from '@renderer/stores/mapOverlays.svelte';
  import { mapZooms } from '@renderer/stores/mapZooms.svelte';
  import { ownViews } from '@renderer/stores/ownViews.svelte';
  import { settingsStore } from '@renderer/stores/settings.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { Character } from '@renderer/types/character';
  import { Logger } from '@renderer/utils/Logger';
  import { formatKeyChord } from '@shared/keyboard/formatKeyChord';
  import type { MapCreature, MapTerrain } from '@shared/views/SlotMap';
  import { untrack } from 'svelte';
  import BossPanel from './BossPanel.svelte';
  import { CreatureMotions, type Point } from './CreatureMotions';
  import {
    drawMap,
    FLOOR_CHANGE_COLOR,
    FLOOR_CHANGE_EDGE_COLOR,
    MONSTER_COLOR,
    OTHER_PLAYER_COLOR,
    VOCATION_COLORS,
  } from './drawMap';
  import HuntingControls from './hunting/HuntingControls.svelte';
  import MapVitals from './hunting/MapVitals.svelte';
  import { isCameraKey } from './isCameraKey';
  import { isDragMove } from './isDragMove';
  import MapSkillDock from './skills/MapSkillDock.svelte';
  import SkillModal from './skills/SkillModal.svelte';
  import VisibilityChooser from './VisibilityChooser.svelte';

  interface Props {
    character: Character;
  }

  let { character }: Props = $props();

  /** The skills window while open, on the slot it was opened from. */
  let skills = $state<{ slot: number | null } | null>(null);

  const ZOOM_STEP = 1.2;

  const slotId = $derived(workspace.slots.find((slot) => slot.character?.id === character.id)?.id);

  const sheet = $derived(slotId ? ownViews.get(slotId, 'sheet') : null);
  // False without a sheet: there is no window then, and the map must not be left inert.
  const isDispatching = $derived(sheet !== null && dispatchLoot.openCharacterId === character.id);

  // For a window that loaded again, and a Character screen that was never opened.
  $effect(() => {
    const id = slotId;
    if (id) untrack(() => ownViews.load(id, 'sheet'));
  });
  // Left open on another screen, it would be there on the way back.
  $effect(() => () => {
    if (dispatchLoot.openCharacterId === character.id) dispatchLoot.close();
  });

  // Typed arrays and whole lists, replaced on each update: no deep proxies.
  let terrain = $state.raw<MapTerrain | null>(null);
  let creatures = $state.raw<MapCreature[]>([]);
  // Fixed for this screen's life: ScreenView makes a new one for another slot or character.
  const characterName = untrack(() => character.name);
  const camera = mapCameras.get(characterName);
  let cellSize = $state(camera.cellSize);
  let width = $state(0);
  let height = $state(0);
  let canvas = $state<HTMLCanvasElement>();
  let context: CanvasRenderingContext2D | null = null;
  const motions = new CreatureMotions();
  /** The camera's state as drawn last, for the Follow button. */
  let isFollowing = $state(camera.isAttached);
  /** The tile drawn in the middle last: where a drag starts from. */
  let drawnCenter: Point = { x: 0, y: 0 };
  /** The mouse button held on the map, and what was in the middle when it went down. */
  let press = $state.raw<{ x: number; y: number; center: Point; isDrag: boolean } | null>(null);

  // Only while this screen is open: what our socket for this slot knows now, then its changes.
  $effect(() => {
    const id = slotId;
    if (!id) return;

    let isOpen = true;
    window.falconer
      .invoke('game-views:map', { slotId: id })
      .then((map) => {
        if (!isOpen) return;
        terrain = map.terrain;
        motions.update(map.creatures, performance.now());
        creatures = map.creatures;
      })
      .catch((error: unknown) => Logger.error('map not read', error));
    const stopTerrain = window.falconer.subscribe('game-views:map-terrain', (update) => {
      if (update.slotId === id) terrain = update.terrain;
    });
    const stopCreatures = window.falconer.subscribe('game-views:map-creatures', (update) => {
      if (update.slotId !== id) return;
      motions.update(update.creatures, performance.now());
      creatures = update.creatures;
    });

    return () => {
      isOpen = false;
      stopTerrain();
      stopCreatures();
    };
  });

  const self = $derived(creatures.find(({ role }) => role === 'self') ?? null);
  /** The player's floor; the biggest one before the player is seen. */
  const floor = $derived.by(() => {
    if (!terrain) return null;

    const onSelf = self && terrain.floors.find(({ z }) => z === self.z);
    if (onSelf) return onSelf;

    return terrain.floors.reduce<(typeof terrain.floors)[number] | null>(
      (biggest, candidate) =>
        !biggest || candidate.cells.length > biggest.cells.length ? candidate : biggest,
      null,
    );
  });
  const onFloor = $derived(creatures.filter(({ z }) => z === floor?.z));
  /** The player, then the party, as the legend names them. */
  const team = $derived(
    onFloor
      .filter(({ role }) => role === 'self' || role === 'party')
      .sort((a, b) => Number(b.role === 'self') - Number(a.role === 'self')),
  );
  const monsterCount = $derived(onFloor.filter(({ role }) => role === 'monster').length);
  const playerCount = $derived(onFloor.filter(({ role }) => role === 'player').length);
  /** "otbm:thais.otbm:769c…" → "thais". */
  const terrainName = $derived(terrain?.terrainId.split(':')[1]?.replace(/\.otbm$/, '') ?? '');

  // The canvas follows its box, at the screen's pixel density.
  $effect(() => {
    if (!canvas || width === 0 || height === 0) return;

    const ratio = window.devicePixelRatio;
    const pixelWidth = Math.round(width * ratio);
    const pixelHeight = Math.round(height * ratio);
    // Setting a canvas's size clears it: a pane shown again keeps its picture until redrawn.
    if (!context || canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
      context = canvas.getContext('2d');
      context?.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    requestDraw();
  });

  let frame = 0;
  /** Draws on the next frame, and keeps drawing while anyone is between two tiles. */
  function requestDraw(): void {
    if (frame) return;

    frame = requestAnimationFrame(() => {
      frame = 0;
      // A hidden pane has no size: nothing to draw.
      if (!context || width === 0) return;

      isFollowing = camera.isAttached;
      const now = performance.now();
      const positionOf = (creature: MapCreature) => motions.positionOf(creature, now);
      drawnCenter = camera.centerOn(
        self
          ? positionOf(self)
          : {
              x: floor ? floor.minX + floor.width / 2 : 0,
              y: floor ? floor.minY + floor.height / 2 : 0,
            },
      );
      drawMap(
        context,
        width,
        height,
        floor,
        creatures,
        { centerX: drawnCenter.x, centerY: drawnCenter.y, cellSize },
        positionOf,
      );
      if (motions.isMoving(now)) requestDraw();
    });
  }

  // Anything shown changed: draw again.
  $effect(() => {
    void [floor, creatures, cellSize, width, height];
    requestDraw();
  });
  $effect(() => () => cancelAnimationFrame(frame));

  function zoom(factor: number): void {
    camera.zoom(factor);
    cellSize = camera.cellSize;
    mapZooms.keep(characterName, cellSize);
  }

  // The zoom of an earlier app run, also when it is read after this screen opened.
  $effect(() => {
    const kept = mapZooms.of(characterName);
    if (kept === null) return;

    camera.useCellSize(kept);
    cellSize = camera.cellSize;
  });

  const terrainId = $derived(terrain?.terrainId);
  $effect(() => {
    if (!terrainId) return;

    camera.showTerrain(terrainId);
    requestDraw();
  });

  function startPress(event: PointerEvent): void {
    if (event.button !== 0 || !terrain) return;

    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    press = { x: event.clientX, y: event.clientY, center: drawnCenter, isDrag: false };
  }

  function dragMap(event: PointerEvent): void {
    if (!press) return;

    const movedX = event.clientX - press.x;
    const movedY = event.clientY - press.y;
    if (!press.isDrag && !isDragMove(movedX, movedY)) return;
    if (!press.isDrag) press = { ...press, isDrag: true };

    camera.drag(press.center, movedX, movedY);
    requestDraw();
  }

  function endPress(): void {
    press = null;
  }

  function follow(): void {
    press = null;
    camera.attach();
    requestDraw();
  }

  /** The "follow" key (Space) follows the player again, on the focused pane's map only. */
  function followBySpace(event: KeyboardEvent): void {
    const isCovered = settingsStore.isOpen || changelogStore.isOpen || skills || isDispatching;
    if (workspace.selectedSlotId !== slotId || isCovered) return;
    if (!isCameraKey(event, keyBindings.current['map-follow'])) return;

    // Also keeps a focused button from being pressed, and the screen from scrolling.
    event.preventDefault();
    follow();
  }

  // Not passive: the wheel zooms the map instead of scrolling the screen.
  $effect(() => {
    if (!canvas) return;

    const target = canvas;
    const zoomByWheel = (event: WheelEvent): void => {
      event.preventDefault();
      zoom(event.deltaY < 0 ? ZOOM_STEP : 1 / ZOOM_STEP);
    };
    target.addEventListener('wheel', zoomByWheel, { passive: false });

    return () => target.removeEventListener('wheel', zoomByWheel);
  });
</script>

<svelte:window onkeydown={followBySpace} />

{#if skills && slotId}
  <SkillModal
    {slotId}
    characterName={character.name}
    initialSlot={skills.slot}
    onClose={() => (skills = null)}
  />
{/if}

{#if slotId && sheet && isDispatching}
  <DispatchDialog {slotId} {sheet} />
{/if}

<!-- Nothing behind an open window of ours takes a click or the keyboard. -->
<div class="flex min-h-0 flex-1 flex-col gap-2" inert={isDispatching}>
  <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
    {#each team as member (member.id)}
      <span class="flex items-center gap-1.5">
        <span
          class="grid size-4 place-items-center rounded-full text-[9px] font-semibold text-white"
          style:background-color={VOCATION_COLORS[member.vocation ?? ''] ?? OTHER_PLAYER_COLOR}
        >
          {member.vocation?.[0]?.toUpperCase() ?? ''}
        </span>
        <span class="text-ink">{member.name}</span>{#if member.role === 'self'}(you){/if}
      </span>
    {/each}
    <span class="flex items-center gap-1.5">
      <span class="size-3 rounded-[3px]" style:background-color={MONSTER_COLOR}></span>
      Monsters <span class="text-ink">{monsterCount}</span>
    </span>
    <span class="flex items-center gap-1.5">
      <span class="size-3 rounded-full" style:background-color={OTHER_PLAYER_COLOR}></span>
      Other players <span class="text-ink">{playerCount}</span>
    </span>
    <span class="flex items-center gap-1.5">
      <span class="size-3 rounded-[3px] border-2" style:border-color={FLOOR_CHANGE_EDGE_COLOR} style:background-color={FLOOR_CHANGE_COLOR}></span>
      Up or down
    </span>
    <VisibilityChooser onSetUpSkills={() => (skills = { slot: null })} />
  </div>

  <div
    class="relative min-h-0 flex-1 overflow-hidden rounded-[10px] border border-line"
    bind:clientWidth={width}
    bind:clientHeight={height}
  >
    <canvas
      bind:this={canvas}
      class={['absolute inset-0 size-full', press?.isDrag ? 'cursor-grabbing' : 'cursor-grab']}
      onpointerdown={startPress}
      onpointermove={dragMap}
      onpointerup={endPress}
      onlostpointercapture={endPress}
      aria-label="Map of {character.name}'s surroundings"
    ></canvas>

    {#if terrain && floor}
      <div
        class="absolute top-2.5 left-2.5 rounded-full border border-line bg-surface-raised px-2.5 py-0.5 font-mono text-xs"
      >
        {terrainName} · floor {floor.z}
      </div>
    {/if}

    {#if slotId}
      <BossPanel {slotId} />
    {/if}

    {#if !terrain}
      <div class="absolute inset-0 flex flex-col">
        <LoadingPanel {slotId} awaited="the map" />
      </div>
    {/if}

    <!--
      The bottom of the map: "Dispatch loot" in the middle, on top of the dock; Follow and the zoom
      buttons in the corner. A narrow pane gives the dock the whole width, under them. The first
      row takes the height the corner needs, so what is in it stays on the dock (or the bottom).
    -->
    <div class="@container pointer-events-none absolute inset-x-2 bottom-2">
      <div class="grid grid-cols-[1.75rem_minmax(0,1fr)_1.75rem] grid-rows-[1fr_auto] items-end gap-x-2">
        {#if sheet && terrain && mapOverlays.isShown('dispatchLoot')}
          <DispatchButton
            characterId={character.id}
            view={sheet.dispatch}
            class="pointer-events-auto col-start-2 row-start-1 max-w-full justify-self-center bg-surface-raised"
          />
        {/if}

        <!--
          The vitals, the dock and the hunting controls. Where the three don't fit side by side,
          the two panels share a row under the dock.
        -->
        <div
          class="col-start-2 row-start-2 mt-1 flex min-w-0 flex-wrap items-stretch justify-center gap-1 @max-[28rem]:col-span-3 @max-[28rem]:col-start-1"
        >
          {#if slotId && terrain}
            <MapVitals
              {slotId}
              class="pointer-events-auto w-48 @max-[52rem]:order-1 @max-[52rem]:w-auto @max-[52rem]:flex-1"
            />
            {#if mapOverlays.isShown('skillDock')}
              <!-- Its own box: a capped dock alone would let the panels back onto its row. -->
              <div
                class="flex min-w-0 max-w-[30rem] flex-1 justify-center @max-[52rem]:max-w-none @max-[52rem]:basis-full"
              >
                <MapSkillDock
                  {slotId}
                  class="pointer-events-auto w-full max-w-[30rem]"
                  onSelect={(slot) => (skills = { slot })}
                />
              </div>
            {/if}
            <HuntingControls
              {slotId}
              class="pointer-events-auto w-48 @max-[52rem]:order-2 @max-[52rem]:w-auto @max-[52rem]:flex-1"
            />
          {/if}
        </div>

        <div
          class="pointer-events-auto col-start-3 row-span-2 row-start-1 flex flex-col gap-1 @max-[28rem]:row-span-1"
        >
          {#if terrain && self}
            <button
              type="button"
              class={[
                'grid size-7 place-items-center rounded-md border hover:border-focus',
                isFollowing
                  ? 'border-focus/70 bg-[color-mix(in_srgb,var(--color-focus)_22%,var(--color-surface-raised))] text-ink'
                  : 'border-line-strong bg-surface-raised text-ink-muted',
              ]}
              aria-label="Follow"
              aria-pressed={isFollowing}
              title="Follow your character ({formatKeyChord(keyBindings.current['map-follow'])})"
              onclick={follow}
            >
              <LocateFixed size={14} aria-hidden="true" />
            </button>
          {/if}
          <button
            type="button"
            class="grid size-7 place-items-center rounded-md border border-line-strong bg-surface-raised hover:border-focus"
            aria-label="Zoom in"
            onclick={() => zoom(ZOOM_STEP)}
          >
            <Plus size={14} aria-hidden="true" />
          </button>
          <button
            type="button"
            class="grid size-7 place-items-center rounded-md border border-line-strong bg-surface-raised hover:border-focus"
            aria-label="Zoom out"
            onclick={() => zoom(1 / ZOOM_STEP)}
          >
            <Minus size={14} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  </div>
</div>
