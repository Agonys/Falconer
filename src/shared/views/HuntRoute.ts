/** One hunt of a route, as the game's messages have it. */
export interface HuntRouteStop {
  huntId: string;
  /** Which of the hunt's difficulties, from 0. */
  tier: number;
}

/** Where the walk is on the lap of the hunt it is in, as `hunt-route-run` says it. */
export interface HuntRouteLap {
  huntId: string;
  /** Steps walked, out of `total`. */
  at: number;
  total: number;
  /** The party is moving on to the next stop. */
  isChanging: boolean;
  /** When the lap was started; null when the app didn't hear its start. */
  startedAt: number | null;
}

/** The route of a party's leader, as its run says it; a difficulty unsaid is -1. */
export interface LeaderRoute {
  stops: HuntRouteStop[];
  /** The stop the run is at. */
  current: number;
}

/** What the window shows of the character's hunt route. */
export interface HuntRouteView {
  /** The saved route, in the order it is walked. */
  stops: HuntRouteStop[];
  /** The stop the character's own running route is at; null while it doesn't run. */
  activeIndex: number | null;
  /** null without a run, or while the game doesn't say where on its lap it is. */
  lap: HuntRouteLap | null;
  /** Whose route the party follows, said to its members; null otherwise. */
  leaderName: string | null;
  /** null unless the party follows a leader's route. */
  leaderRoute: LeaderRoute | null;
  /** null until the game said. */
  isPremium: boolean | null;
}

/** A click on the Route page: the whole new route, or its start or stop. */
export type HuntRouteAction =
  | { type: 'save'; stops: HuntRouteStop[] }
  | { type: 'start' }
  | { type: 'stop' };
