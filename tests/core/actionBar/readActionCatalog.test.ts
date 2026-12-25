import {
  parseActionCatalog,
  parseExtraSupportIds,
  parseSpellCosts,
} from '@core/actionBar/readActionCatalog';
import { describe, expect, it } from 'vitest';

/** The shapes read from the game's chunk, with made-up names and mostly made-up ids. */
const SOURCE = [
  'var a=["haste","heal-friend","energy-wave","energy-strike","made-up-heal"]',
  'b=new Set(["ultimate-healing-rune"])',
  'c=new Set(["sudden-death-rune","made-up-rune"])',
  'd=new Set(["energy-strike","divine-grenade"])',
  'e=new Set(["blood-rage"])',
  'f=new Set([...e,"magic-shield","avatar-of-steel"])',
  'g=new Set(["heal-friend"])',
  'h=new Set(["mass-healing"])',
  'i=new Set(["divine-grenade"])',
  'j=new Set(["energy-wave","made-up-wave"])',
  'k=new Set(["haste","blood-rage","magic-shield","avatar-of-steel","made-up-buff"])',
  'l={"made-up-potion":11,"mana-potion":12}',
  'm={"sudden-death-rune":21,"ultimate-healing-rune":22}',
  'n=new Set(["light-healing"])',
  'o=new Set(["supreme-health-potion"])',
  'p=["sudden-death-rune","ultimate-healing-rune"]',
  'q=["mana-potion","supreme-health-potion"]',
  'r={"made-up-heal":"Made-up \\\'Heal",haste:"Haste"}',
  's={"made-up-heal":{vocations:["druid"],level:8,magicLevel:0},haste:{level:14}}',
].join(',');

describe('parseActionCatalog', () => {
  it('tells the lists apart by the smallest set holding an action', () => {
    expect(parseActionCatalog(SOURCE)).toMatchObject({
      attackSpellIds: ['energy-strike', 'divine-grenade'],
      targetAreaSpellIds: ['divine-grenade'],
      focusSpellIds: ['blood-rage'],
      nearbySpellIds: ['blood-rage', 'magic-shield', 'avatar-of-steel'],
      areaSpellIds: ['energy-wave', 'made-up-wave'],
      singleRuneIds: ['sudden-death-rune', 'made-up-rune'],
      itemIds: {
        'made-up-potion': 11,
        'mana-potion': 12,
        'sudden-death-rune': 21,
        'ultimate-healing-rune': 22,
      },
    });
  });

  it('lists every action with its name and requirements', () => {
    const actions = parseActionCatalog(SOURCE)?.actions ?? [];

    expect(actions.find(({ id }) => id === 'made-up-heal')).toEqual({
      id: 'made-up-heal',
      kind: 'spell',
      name: "Made-up 'Heal",
      vocations: ['druid'],
      level: 8,
      magicLevel: 0,
    });
    expect(actions.filter(({ kind }) => kind !== 'spell')).toHaveLength(4);
    expect(parseSpellCosts('x={haste:{words:"w",kind:"support",mana:60,cooldownMs:2e3}}')).toEqual(
      new Map([['haste', { mana: 60, cooldownMs: 2000 }]]),
    );
  });

  it('writes what a potion gives back', () => {
    const range = (id: string, min: number) => `"${id}":{kind:"range",min:${min},max:200}`;
    const source = `${SOURCE},t={${range('supreme-health-potion', 100)},${range('mana-potion', 50)}}`;
    const actions = parseActionCatalog(source)?.actions ?? [];
    const effectOf = (wanted: string) => actions.find(({ id }) => id === wanted)?.effect;

    expect(effectOf('supreme-health-potion')).toBe('Heals 100–200 health');
    expect(effectOf('mana-potion')).toBe('Restores 50–200 mana');
  });

  it('is null when a list is missing', () => {
    expect(parseActionCatalog(SOURCE.replace('mass-healing', 'renamed'))).toBeNull();
  });
});

describe('parseExtraSupportIds', () => {
  const source =
    'var T=new Set(["test-shout","test-curse"]);function v(e){let t=e.spellId;' +
    'return T.has(t)||_.has(t)?["support"]:s.has(t)?["attack"]:["heal"]}';

  it('reads the list the grouping function keeps itself', () => {
    expect(parseExtraSupportIds(source)).toEqual(['test-shout', 'test-curse']);
  });

  it('is null in a chunk without that function', () => {
    expect(parseExtraSupportIds('var T=new Set(["test-shout"])')).toBeNull();
  });
});
