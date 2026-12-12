/** One tweak of the game page. `init` runs once per page load. */
export abstract class BaseController {
  abstract readonly name: string;

  abstract init(): void;
}
