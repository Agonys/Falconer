import type { MarketAction } from '@shared/views/Market';
import type { MarketSpot } from '@shared/workspace/MarketSpots';
import { isMarketAnswered, type MarketAnswers } from './isMarketAnswered';

type ShownSpot = Pick<MarketSpot, 'tab' | 'listingTab' | 'selected'>;

/** What the shown tab is drawn from. The picked item's offers come after the list. */
function listNeeded({ tab, listingTab, selected }: ShownSpot, answers: MarketAnswers) {
  if (tab === 'traders') return [{ type: 'open-shop' }, { type: 'open-valuables' }] as const;
  if (listingTab === 'mine') return [{ type: 'my-offers' }] as const;
  if (listingTab === 'history') return [{ type: 'history' }] as const;

  const list = { type: 'open-auction' } as const;
  if (!selected || !isMarketAnswered(list, answers)) return [list];

  return [{ type: 'browse', itemId: selected.itemId }] as const;
}

/** The reads the screen still waits for. */
export function listMissingMarketActions(spot: ShownSpot, answers: MarketAnswers): MarketAction[] {
  return listNeeded(spot, answers).filter((action) => !isMarketAnswered(action, answers));
}
