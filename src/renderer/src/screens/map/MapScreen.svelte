<script lang="ts">
  import LocateFixed from '@lucide/svelte/icons/locate-fixed';
  import Minus from '@lucide/svelte/icons/minus';
  import Plus from '@lucide/svelte/icons/plus';
  import {
    describeOwnConnection,
    isOwnConnectionOpen,
    ownConnections,
  } from '@renderer/stores/ownConnections.svelte';
  import { settingsStore } from '@renderer/stores/settings.svelte';
  import { workspace } from '@renderer/stores/workspace.svelte';
  import type { Character } from '@renderer/types/character';
  import { Logger } from '@renderer/utils/Logger';
  import type { MapCreature, MapTerrain } from '@shared/views/SlotMap';
  import { CreatureMotions, type Point } from './CreatureMotions';
  import {
    drawMap,
    FLOOR_CHANGE_COLOR,
    FLOOR_CHANGE_EDGE_COLOR,
    MONSTER_COLOR,
    OTHER_PLAYER_COLOR,
    VOCATION_COLORS,
  } from './drawMap';
  import { isCameraKey } from './isCameraKey';
  import { MapCamera } from './MapCamera';

  interface Props {
    character: Character;
  }

  let { character }: Props = $props();

  const MIN_CELL_SIZE = 3;
  const MAX_CELL_SIZE = 40;
  const DEFAULT_CELL_SIZE = 14;
  const ZOOM_STEP = 1.2;
  /** A press that moves less than this is a click, not a drag. */
  const DRAG_START_PX = 3;

  const slotId = $derived(workspace.slots.find((slot) => slot.character?.id === character.id)?.id);
  const own = $derived(slotId ? ownConnections.statuses[slotId] : undefined);

  // Typed arrays and whole lists, replaced on each update: no deep proxies.
  let terrain = $state.raw<MapTerrain | null>(null);
  let creatures = $state.raw<MapCreature[]>([]);
  let cellSize = $state(DEFAULT_CELL_SIZE);
  let width = $state(0);
  let height = $state(0);
  let canvas = $state<HTMLCanvasElement>();
  let context: CanvasRenderingContext2D | null = null;
  const motions = new CreatureMotions();
  const camera = new MapCamera();
  /** The camera's state as drawn last, for the indicator. */
  let isAttached = $state(true);
  /** The tile drawn in the middle last: where a drag starts from. */
  let drawnCenter: Point = { x: 0, y: 0 };
  /** The mouse button held on the map, and what was in the middle when it went down. */
  let press = $state.raw<{ x: number; y: number; center: Point; isDrag: boolean } | null>(null);

  // Only while this screen is open: what our socket for this slot knows now, then its changes.
  $effect(() => {
    const id = slotId;
    if (!id) return;

    camera.attach();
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

      isAttached = camera.isAttached;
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
    cellSize = Math.min(MAX_CELL_SIZE, Math.max(MIN_CELL_SIZE, cellSize * factor));
  }

  // A spot dragged to means nothing on another terrain: follow the player there.
  const terrainId = $derived(terrain?.terrainId);
  $effect(() => {
    void terrainId;
    camera.attach();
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
    if (!press.isDrag && Math.hypot(movedX, movedY) < DRAG_START_PX) return;
    if (!press.isDrag) press = { ...press, isDrag: true };

    camera.drag(press.center, movedX, movedY, cellSize);
    requestDraw();
  }

  function endPress(): void {
    press = null;
  }

  /** Space follows the player again, on the focused pane's map only. */
  function attachBySpace(event: KeyboardEvent): void {
    if (workspace.selectedSlotId !== slotId || settingsStore.isOpen) return;
    if (!isCameraKey(event)) return;

    // Also keeps a focused button from being pressed, and the screen from scrolling.
    event.preventDefault();
    press = null;
    camera.attach();
    requestDraw();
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

<svelte:window onkeydown={attachBySpace} />

<div class="flex min-h-0 flex-1 flex-col gap-2">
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

    {#if !terrain}
      <div class="absolute inset-0 grid place-items-center p-4 text-center text-ink-muted">
        <div class="flex max-w-sm flex-col items-center gap-2">
          <p>
            The map comes from our own connection to the game: {describeOwnConnection(
              own,
            ).toLowerCase()}.
          </p>
          {#if own?.detail && !isOwnConnectionOpen(own)}
            <p class="text-xs">{own.detail}</p>
          {/if}
          {#if slotId && !isOwnConnectionOpen(own)}
            <button
              type="button"
              class="h-7 rounded-md border border-line-strong bg-surface px-2.5 text-xs text-ink hover:border-focus"
              onclick={() => slotId && ownConnections.connect(slotId)}
            >
              Reconnect
            </button>
          {/if}
        </div>
      </div>
    {/if}

    {#if terrain && self && isAttached}
      <div
        class="pointer-events-none absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border border-line bg-surface-raised/80 px-2 py-0.5 text-[11px] whitespace-nowrap text-ink-muted"
      >
        <LocateFixed size={12} aria-hidden="true" />Following
      </div>
    {/if}

    <div class="absolute right-2 bottom-2 flex flex-col gap-1">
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
