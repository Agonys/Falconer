import { readRoomBossName } from '@core/bosses/readRoomBossName';
import type { GameMessage } from '@core/protocol/messageTypes';
import { isFiniteNumber, isRecord, isString } from '@core/utils/validators';

/** A floor's tiles as one cell each, row by row from (minX, minY). */
export const CELL_NONE = 0;
export const CELL_WALKABLE = 1;
export const CELL_BLOCKED = 2;
/** Stairs, ladders, holes: whatever the game's minimap marks yellow (`readFloorChanges`). */
export const CELL_FLOOR_CHANGE = 3;

export interface TerrainFloor {
  z: number;
  minX: number;
  minY: number;
  width: number;
  height: number;
  /** A `CELL_*` per tile, at `(y - minY) * width + (x - minX)`. */
  cells: Uint8Array;
}

export interface Terrain {
  terrainId: string;
  floors: TerrainFloor[];
}

/** Whose creature it is, as the map draws it. */
export type MapCreatureRole = 'self' | 'party' | 'player' | 'monster' | 'other';

export interface MapCreature {
  id: number;
  role: MapCreatureRole;
  name: string;
  /** Players' only: `knight`, `paladin`, `sorcerer`, `druid`. */
  vocation: string | null;
  x: number;
  y: number;
  z: number;
  healthPercent: number;
  /** The boss of the fight going on. */
  isBoss: boolean;
  /** How long its last step to the next tile takes, in ms: the window glides it over that. */
  moveMs: number;
}

/** What a message changed: the terrain shown, the creatures, or nothing. */
export type WorldMapChange = 'terrain' | 'creatures' | null;

interface Position {
  x: number;
  y: number;
  z: number;
}

function readPosition(value: unknown): Position | null {
  if (!isRecord(value)) return null;

  const { x, y, z } = value;
  return isFiniteNumber(x) && isFiniteNumber(y) && isFiniteNumber(z) ? { x, y, z } : null;
}

/** Whether a tile's ground or any item on it is one of `appearanceIds`. */
function hasAppearance(tile: Record<string, unknown>, appearanceIds: ReadonlySet<number>): boolean {
  if (appearanceIds.size === 0) return false;

  const things = [tile.ground, ...(Array.isArray(tile.items) ? tile.items : [])];
  return things.some(
    (thing) =>
      isRecord(thing) &&
      isFiniteNumber(thing.appearanceId) &&
      appearanceIds.has(thing.appearanceId),
  );
}

/**
 * The terrain's tiles, a grid per floor around the tiles it has. A tile holding one of
 * `floorChangeIds` is a floor change, blocked or not.
 */
export function buildTerrain(
  terrainId: string,
  tiles: unknown[],
  floorChangeIds: ReadonlySet<number> = new Set(),
): Terrain {
  const byFloor = new Map<number, Array<{ x: number; y: number; cell: number }>>();
  for (const tile of tiles) {
    if (!isRecord(tile)) continue;
    const position = readPosition(tile.position);
    if (!position) continue;

    const cell = hasAppearance(tile, floorChangeIds)
      ? CELL_FLOOR_CHANGE
      : tile.blocked === true
        ? CELL_BLOCKED
        : CELL_WALKABLE;
    const floor = byFloor.get(position.z) ?? [];
    floor.push({ x: position.x, y: position.y, cell });
    byFloor.set(position.z, floor);
  }

  const floors = [...byFloor].map(([z, floorTiles]): TerrainFloor => {
    let minX = Number.POSITIVE_INFINITY;
    let minY = Number.POSITIVE_INFINITY;
    let maxX = Number.NEGATIVE_INFINITY;
    let maxY = Number.NEGATIVE_INFINITY;
    for (const { x, y } of floorTiles) {
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    }
    const width = maxX - minX + 1;
    const height = maxY - minY + 1;
    const cells = new Uint8Array(width * height);
    for (const { x, y, cell } of floorTiles) cells[(y - minY) * width + (x - minX)] = cell;

    return { z, minX, minY, width, height, cells };
  });
  floors.sort((a, b) => a.z - b.z);

  return { terrainId, floors };
}

/**
 * Where everything is, from the server's messages only: the terrain of the instance the player
 * is in (walkable and blocked tiles, as `scenario-terrain` sends them once per terrain and
 * connection), and the creatures the server shows the player, with whose they are.
 */
export class WorldMap {
  private readonly terrains = new Map<string, Terrain>();
  private terrainId: string | null = null;
  private readonly creatures = new Map<number, MapCreature>();
  private playerId: number | null = null;
  /** The creature of the boss fight going on; it may be told before the creature appears. */
  private bossId: number | null = null;
  /** The boss room's boss by name, for a fight joined after its start, which is never told. */
  private roomBossName: string | null = null;
  private partyIds = new Set<number>();

  /** Stairs, ladders and holes, when the game's appearances could be read. */
  private floorChangeIds: ReadonlySet<number>;
  /** False while they are still being read: terrains are then kept to be built again. */
  private hasFloorChanges: boolean;
  private readonly rawTiles = new Map<string, unknown[]>();

  constructor(floorChangeIds?: ReadonlySet<number>) {
    this.floorChangeIds = floorChangeIds ?? new Set();
    this.hasFloorChanges = floorChangeIds !== undefined;
  }

  /**
   * The appearances were read after the terrain arrived (read in the background): the terrains
   * already built are built again with the stairs, ladders and holes marked. 'terrain' when the
   * terrain being shown changed.
   */
  setFloorChangeIds(floorChangeIds: ReadonlySet<number>): WorldMapChange {
    this.floorChangeIds = floorChangeIds;
    this.hasFloorChanges = true;
    for (const [terrainId, tiles] of this.rawTiles) {
      this.terrains.set(terrainId, buildTerrain(terrainId, tiles, floorChangeIds));
    }
    const isShown = this.terrainId !== null && this.rawTiles.has(this.terrainId);
    this.rawTiles.clear();

    return isShown ? 'terrain' : null;
  }

  get terrain(): Terrain | null {
    return this.terrainId ? (this.terrains.get(this.terrainId) ?? null) : null;
  }

  get creatureList(): MapCreature[] {
    return [...this.creatures.values()];
  }

  receive(message: GameMessage): WorldMapChange {
    switch (message.type) {
      case 'welcome':
        if (isFiniteNumber(message.playerId)) this.playerId = message.playerId;
        return this.updateRoles();
      case 'party-update':
        return this.readParty(message);
      case 'scenario-terrain':
        return this.readTerrain(message);
      case 'instance-enter': {
        if (!isString(message.terrainId)) return null;

        this.terrainId = message.terrainId;
        this.bossId = null;
        this.roomBossName = readRoomBossName(message.scenarioId);
        this.creatures.clear();
        return 'terrain';
      }
      case 'creature-appear':
        return this.readCreature(message.creature);
      case 'creature-move': {
        const creature = isFiniteNumber(message.id) ? this.creatures.get(message.id) : undefined;
        const to = readPosition(message.to);
        if (!creature || !to) return null;

        Object.assign(creature, to, {
          moveMs: isFiniteNumber(message.durationMs) ? message.durationMs : 0,
        });
        return 'creatures';
      }
      case 'creature-health': {
        const creature = isFiniteNumber(message.id) ? this.creatures.get(message.id) : undefined;
        if (!creature || !isFiniteNumber(message.healthPercent)) return null;

        creature.healthPercent = message.healthPercent;
        this.markRoomBoss(creature);
        return 'creatures';
      }
      case 'creature-disappear':
        return isFiniteNumber(message.id) && this.creatures.delete(message.id) ? 'creatures' : null;
      case 'daily-boss-fight': {
        if (message.fight === null) return this.endFight();
        if (!isRecord(message.fight) || !isFiniteNumber(message.fight.creatureId)) return null;

        return this.setBoss(message.fight.creatureId);
      }
      case 'daily-boss-victory':
        return this.endFight();
      default:
        return null;
    }
  }

  private endFight(): WorldMapChange {
    this.roomBossName = null;

    return this.setBoss(null);
  }

  /** With no fight told: the monster with the room boss's name, once it has lost health. */
  private markRoomBoss({ id, role, name, healthPercent }: MapCreature): void {
    if (this.bossId !== null || name !== this.roomBossName) return;
    if (role !== 'monster' || healthPercent >= 100) return;

    this.setBoss(id);
  }

  private setBoss(bossId: number | null): WorldMapChange {
    this.bossId = bossId;

    let changed: WorldMapChange = null;
    for (const creature of this.creatures.values()) {
      const isBoss = creature.id === bossId;
      if (isBoss === creature.isBoss) continue;

      creature.isBoss = isBoss;
      changed = 'creatures';
    }
    return changed;
  }

  private readTerrain(message: GameMessage): WorldMapChange {
    if (!isString(message.terrainId) || !Array.isArray(message.tiles)) return null;

    const terrain = buildTerrain(message.terrainId, message.tiles, this.floorChangeIds);
    this.terrains.set(message.terrainId, terrain);
    if (!this.hasFloorChanges) this.rawTiles.set(message.terrainId, message.tiles);
    return message.terrainId === this.terrainId ? 'terrain' : null;
  }

  private readCreature(value: unknown): WorldMapChange {
    if (!isRecord(value) || !isFiniteNumber(value.id)) return null;
    const position = readPosition(value.position);
    if (!position) return null;

    const kind = isString(value.kind) ? value.kind : '';
    const creature: MapCreature = {
      id: value.id,
      role: this.roleOf(value.id, kind),
      name: isString(value.name) ? value.name : '',
      vocation: isString(value.vocation) ? value.vocation : null,
      ...position,
      healthPercent: isFiniteNumber(value.healthPercent) ? value.healthPercent : 100,
      isBoss: value.id === this.bossId,
      moveMs: 0,
    };
    this.creatures.set(creature.id, creature);
    this.markRoomBoss(creature);
    return 'creatures';
  }

  private readParty(message: GameMessage): WorldMapChange {
    if (!Array.isArray(message.members)) return null;

    this.partyIds = new Set(
      message.members.map((member) => (isRecord(member) ? member.id : null)).filter(isFiniteNumber),
    );
    return this.updateRoles();
  }

  private updateRoles(): WorldMapChange {
    let changed: WorldMapChange = null;
    for (const creature of this.creatures.values()) {
      const kind = creature.role === 'monster' ? 'monster' : 'player';
      const role = creature.role === 'other' ? 'other' : this.roleOf(creature.id, kind);
      if (role === creature.role) continue;

      creature.role = role;
      changed = 'creatures';
    }
    return changed;
  }

  private roleOf(id: number, kind: string): MapCreatureRole {
    if (id === this.playerId) return 'self';
    if (this.partyIds.has(id)) return 'party';
    if (kind === 'player') return 'player';
    if (kind === 'monster') return 'monster';
    return 'other';
  }
}
