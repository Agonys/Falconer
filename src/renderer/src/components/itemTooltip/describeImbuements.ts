import type { TooltipItem } from './tooltipItem';

const MINUTE_MS = 60_000;

/** One imbuement slot; an empty one has no name. */
export interface ImbuementRow {
  name: string | null;
  timeLeft: string;
  dotClass: string;
}

/** By the word of its name that says which it is. */
const DOT_CLASSES: Record<string, string> = {
  scorch: 'bg-element-fire',
  venom: 'bg-element-earth',
  frost: 'bg-element-ice',
  electrify: 'bg-element-energy',
  reap: 'bg-element-death',
  vampirism: 'bg-loss',
  void: 'bg-mana',
  strike: 'bg-gold',
};

const OTHER_DOT_CLASS = 'bg-ink-muted';
const EMPTY_ROW: ImbuementRow = { name: null, timeLeft: '', dotClass: 'border border-line-strong' };

function formatTimeLeft(ms: number): string {
  const minutes = Math.floor(ms / MINUTE_MS);
  const hours = Math.floor(minutes / 60);

  return hours > 0 ? `${hours} h ${minutes % 60} m` : `${minutes} m`;
}

function findDotClass(name: string): string {
  const words = name.toLowerCase().split(' ');

  return words.map((word) => DOT_CLASSES[word]).find(Boolean) ?? OTHER_DOT_CLASS;
}

/** An item's imbuement slots in order, as last said by the game. */
export function describeImbuements({ stats, imbuements = [] }: TooltipItem): ImbuementRow[] {
  const slotCount = Math.max(stats?.imbuementSlots ?? 0, ...imbuements.map(({ slot }) => slot + 1));

  return Array.from({ length: slotCount }, (_, index) => {
    const imbuement = imbuements.find(({ slot }) => slot === index);
    if (!imbuement || imbuement.remainingMs <= 0) return EMPTY_ROW;

    const { name, remainingMs } = imbuement;

    return { name, timeLeft: formatTimeLeft(remainingMs), dotClass: findDotClass(name) };
  });
}
