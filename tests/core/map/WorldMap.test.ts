import {
  buildTerrain,
  CELL_BLOCKED,
  CELL_FLOOR_CHANGE,
  CELL_NONE,
  CELL_WALKABLE,
  WorldMap,
} from '@core/map/WorldMap';
import { describe, expect, it } from 'vitest';

function tile(x: number, y: number, z: number, blocked = false) {
  return { position: { x, y, z }, ground: null, items: [], blocked };
}

function creature(id: number, kind: string, x: number, y: number, z = 7) {
  return {
    type: 'creature-appear',
    creature: { id, kind, name: `c${id}`, position: { x, y, z }, healthPercent: 100 },
  };
}

describe('buildTerrain', () => {
  it('makes a grid per floor around its tiles, blocked apart from walkable', () => {
    const terrain = buildTerrain('t', [
      tile(10, 20, 7),
      tile(12, 21, 7, true),
      tile(5, 5, 6),
      { position: 'broken' },
    ]);

    expect(
      terrain.floors.map(({ z, minX, minY, width, height }) => [z, minX, minY, width, height]),
    ).toEqual([
      [6, 5, 5, 1, 1],
      [7, 10, 20, 3, 2],
    ]);
    expect([...terrain.floors[1].cells]).toEqual([
      CELL_WALKABLE,
      CELL_NONE,
      CELL_NONE,
      CELL_NONE,
      CELL_NONE,
      CELL_BLOCKED,
    ]);
  });

  it('marks the tiles holding a floor change, blocked or not', () => {
    const stairs = { ...tile(1, 0, 7, true), items: [{ uid: 1, appearanceId: 1385 }] };
    const ladder = { ...tile(2, 0, 7), ground: { uid: 2, appearanceId: 1948 } };
    const terrain = buildTerrain('t', [tile(0, 0, 7), stairs, ladder], new Set([1385, 1948]));

    expect([...terrain.floors[0].cells]).toEqual([
      CELL_WALKABLE,
      CELL_FLOOR_CHANGE,
      CELL_FLOOR_CHANGE,
    ]);
  });
});

describe('WorldMap', () => {
  function enter(): WorldMap {
    const map = new WorldMap();
    map.receive({ type: 'welcome', playerId: 1 });
    map.receive({ type: 'scenario-terrain', terrainId: 'hunt', tiles: [tile(0, 0, 7)] });
    map.receive({ type: 'instance-enter', terrainId: 'hunt', scenarioId: 'x' });

    return map;
  }

  it('builds the terrain again once the floor changes are read later', () => {
    const map = new WorldMap();
    const stairs = { ...tile(0, 0, 7), items: [{ uid: 1, appearanceId: 1385 }] };
    map.receive({ type: 'scenario-terrain', terrainId: 'hunt', tiles: [stairs] });
    map.receive({ type: 'instance-enter', terrainId: 'hunt', scenarioId: 'x' });
    expect(map.terrain?.floors[0].cells[0]).toBe(CELL_WALKABLE);

    expect(map.setFloorChangeIds(new Set([1385]))).toBe('terrain');
    expect(map.terrain?.floors[0].cells[0]).toBe(CELL_FLOOR_CHANGE);
    expect(map.setFloorChangeIds(new Set([1385]))).toBeNull();
  });

  it('shows the terrain of the instance entered, sent before it', () => {
    const map = enter();

    expect(map.terrain?.terrainId).toBe('hunt');
  });

  it('tells the player, teammates, other players and monsters apart', () => {
    const map = enter();
    map.receive(creature(1, 'player', 0, 0));
    map.receive(creature(2, 'player', 1, 0));
    map.receive(creature(3, 'player', 2, 0));
    map.receive(creature(4, 'monster', 3, 0));
    const change = map.receive({ type: 'party-update', members: [{ id: 1 }, { id: 2 }] });

    expect(change).toBe('creatures');
    expect(map.creatureList.map(({ id, role }) => [id, role])).toEqual([
      [1, 'self'],
      [2, 'party'],
      [3, 'player'],
      [4, 'monster'],
    ]);
  });

  it('marks the boss of the fight until it ends or is defeated', () => {
    const map = enter();
    const fight = { type: 'daily-boss-fight', fight: { creatureId: 4 } };
    const bosses = () => map.creatureList.filter(({ isBoss }) => isBoss).map(({ id }) => id);
    map.receive(creature(4, 'monster', 3, 0));
    map.receive(creature(5, 'monster', 2, 0));

    expect(map.receive(fight)).toBe('creatures');
    expect(bosses()).toEqual([4]);
    expect(map.receive(fight)).toBeNull();

    expect(map.receive({ type: 'daily-boss-fight', fight: null })).toBe('creatures');
    expect(bosses()).toEqual([]);

    map.receive(fight);
    expect(map.receive({ type: 'daily-boss-victory', bossName: 'c4' })).toBe('creatures');
    expect(bosses()).toEqual([]);
  });

  it('marks a boss that appears after its fight was told, until another instance', () => {
    const map = enter();
    map.receive({ type: 'daily-boss-fight', fight: { creatureId: 4 } });
    map.receive(creature(4, 'monster', 3, 0));
    expect(map.creatureList[0].isBoss).toBe(true);

    map.receive({ type: 'instance-enter', terrainId: 'city' });
    map.receive(creature(4, 'monster', 3, 0));
    expect(map.creatureList[0].isBoss).toBe(false);
  });

  it('marks the boss of a fight joined late by its name, once it has lost health', () => {
    const map = enter();
    map.receive({ type: 'instance-enter', terrainId: 'room', scenarioId: 'boss-jaul' });
    const jaul = { id: 4, kind: 'monster', name: 'Jaul', position: { x: 1, y: 0, z: 7 } };
    const bosses = () => map.creatureList.filter(({ isBoss }) => isBoss).map(({ id }) => id);
    map.receive(creature(5, 'monster', 2, 0));
    map.receive({ type: 'creature-appear', creature: { ...jaul, healthPercent: 100 } });
    map.receive({ type: 'creature-health', id: 5, healthPercent: 50 });
    expect(bosses()).toEqual([]);

    map.receive({ type: 'creature-health', id: 4, healthPercent: 72 });
    expect(bosses()).toEqual([4]);

    map.receive({ type: 'daily-boss-fight', fight: null });
    map.receive({ type: 'creature-health', id: 4, healthPercent: 1 });
    expect(bosses()).toEqual([]);
  });

  it('follows moves, health and leaving, and forgets everyone on a new instance', () => {
    const map = enter();
    map.receive(creature(4, 'monster', 3, 0));
    map.receive({
      type: 'creature-move',
      id: 4,
      from: {},
      to: { x: 4, y: 1, z: 7 },
      durationMs: 300,
    });
    map.receive({ type: 'creature-health', id: 4, healthPercent: 40 });

    expect(map.creatureList[0]).toMatchObject({ x: 4, y: 1, healthPercent: 40 });
    expect(map.creatureList[0]).toMatchObject({ moveMs: 300 });
    expect(map.receive({ type: 'creature-move', id: 99, to: { x: 1, y: 1, z: 7 } })).toBeNull();

    map.receive(creature(5, 'monster', 3, 0));
    expect(map.receive({ type: 'creature-disappear', id: 5 })).toBe('creatures');

    map.receive({ type: 'instance-enter', terrainId: 'city' });
    expect(map.creatureList).toEqual([]);
    expect(map.terrain).toBeNull();
  });
});
