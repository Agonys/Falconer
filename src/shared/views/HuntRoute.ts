/** One hunt of a route, as the game's messages have it. */
export interface HuntRouteStop {
  huntId: string;
  /** Which of the hunt's difficulties, from 0. */
  tier: number;
}

/** What the window shows of the character's hunt route. */
export interface HuntRouteView {
  /** The saved route, in the order it is walked. */
  stops: HuntRouteStop[];
  /** The stop the character's own running route is at; null while it doesn't run. */
  activeIndex: number | null;
  /** Whose route the party follows, said to its members; null otherwise. */
  leaderName: string | null;
  /** null until the game said. */
  isPremium: boolean | null;
}

/** A click on the Route page: the whole new route, or its start or stop. */
export type HuntRouteAction =
  | { type: 'save'; stops: HuntRouteStop[] }
  | { type: 'start' }
  | { type: 'stop' };
