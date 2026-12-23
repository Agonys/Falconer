/** A warning at the bottom of an item's tooltip. */
export interface Caution {
  title: string;
  text: string;
}

function discharged(cost: string): Caution {
  return { title: 'Discharged', text: `Recharge it for ${cost}.` };
}

/** The bare items the game's code has a note for, by kind: nothing in its messages says it. */
const CAUTIONS: Record<number, Caution> = {
  22060: {
    title: 'Discharged',
    text:
      'Wear it to recharge with 1 moonlight crystal from your backpack or satchel, or hand ' +
      'both in at the Valuables counter.',
  },
  29429: discharged('2 silver tokens'),
  30401: discharged('2 silver tokens'),
  39235: discharged('2 silver tokens'),
  6530: { title: 'Worn out', text: 'Wear them to repair for 30,000 gold from your purse.' },
};

export function findCaution(kindId: number): Caution | null {
  return CAUTIONS[kindId] ?? null;
}
