import { Logger } from '@page/Logger';
import type { BaseController } from './BaseController';

/** Starts the tweaks; one that throws is logged and left out, the others still run. */
export class Registry {
  private readonly loadedNames = new Set<string>();

  get names(): string[] {
    return [...this.loadedNames];
  }

  loadAll(controllers: BaseController[]): void {
    for (const controller of controllers) this.load(controller);
  }

  private load(controller: BaseController): void {
    const { name } = controller;
    if (this.loadedNames.has(name)) {
      Logger.error('tweak is already loaded', name);
      return;
    }

    try {
      controller.init();
      this.loadedNames.add(name);
    } catch (error) {
      Logger.error('tweak failed to start', { name, error });
    }
  }
}
