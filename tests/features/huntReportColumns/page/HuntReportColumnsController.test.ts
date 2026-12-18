import { HuntReportColumnsController } from '@features/huntReportColumns/page';
import type { DomObserver } from '@page/dom/DomObserver';
import type { PageSettings } from '@page/PageSettings';
import { DEFAULT_APP_SETTINGS } from '@shared/settings/AppSettings';
import { afterEach, describe, expect, it, vi } from 'vitest';

/** Just enough of an element: a tree, classes and `:scope >` / `.class` lookups. */
class FakeElement {
  children: FakeElement[] = [];
  parent: FakeElement | null = null;
  className = '';
  title = '';
  textContent = '';
  readonly dataset: Record<string, string> = {};
  readonly style: Record<string, string> = {};
  right = 0;
  offsetLeft = 0;
  private readonly listeners: Record<string, (event: unknown) => void> = {};

  constructor(className = '', children: FakeElement[] = [], textContent = '') {
    this.className = className;
    this.textContent = textContent;
    this.append(...children);
  }

  readonly classList = {
    contains: (name: string) => this.className.split(' ').includes(name),
    toggle: (name: string, isOn: boolean) => {
      const others = this.className.split(' ').filter((other) => other && other !== name);
      this.className = [...others, ...(isOn ? [name] : [])].join(' ');
    },
  };

  matches(selector: string): boolean {
    const name = selector.replace(':scope > ', '');
    if (name === 'summary span') return this.className === 'title';
    if (name === 'header') return this.className === 'header';

    return this.classList.contains(name.slice(name.indexOf('.') + 1));
  }

  querySelectorAll(selector: string): FakeElement[] {
    const isChildOnly = selector.startsWith(':scope > ');

    return this.children.flatMap((child) => [
      ...(child.matches(selector) ? [child] : []),
      ...(isChildOnly ? [] : child.querySelectorAll(selector)),
    ]);
  }

  querySelector(selector: string): FakeElement | null {
    return this.querySelectorAll(selector)[0] ?? null;
  }

  append(...nodes: FakeElement[]): void {
    for (const node of nodes) {
      node.remove();
      node.parent = this;
      this.children.push(node);
    }
  }

  insertBefore(node: FakeElement, before: FakeElement): void {
    node.parent = this;
    this.children.splice(this.children.indexOf(before), 0, node);
  }

  remove(): void {
    if (this.parent) this.parent.children = this.parent.children.filter((child) => child !== this);
    this.parent = null;
  }

  setAttribute(): void {}

  addEventListener(type: string, listener: (event: unknown) => void): void {
    this.listeners[type] = listener;
  }

  click(): void {
    this.listeners.click?.({ preventDefault: () => {}, stopPropagation: () => {} });
  }

  getBoundingClientRect() {
    return { right: this.right };
  }
}

function section(title: string, content: string): FakeElement {
  return new FakeElement('hunt-report-section', [
    new FakeElement('title', [], title),
    new FakeElement(content),
  ]);
}

function start(stored: string | null = null) {
  const blocks = [
    new FakeElement('hunt-report-head'),
    new FakeElement('hunt-report-stats'),
    section('Kills', 'hunt-report-kill'),
    section('Damage dealt', 'hunt-report-bar'),
    section('Espólio', 'hunt-report-item'),
    section('Gastos', 'hunt-report-item'),
  ];
  const body = new FakeElement('hunt-report-body', blocks);
  const header = new FakeElement('header', [new FakeElement('hunt-report-close')]);
  const report = new FakeElement('hunt-report-window', [header, body]);
  const settings = { current: { ...DEFAULT_APP_SETTINGS.gameViews }, onChange: () => {} };
  const storage = { getItem: () => stored, setItem: vi.fn() };
  let onFrame = () => {};

  vi.stubGlobal('document', {
    querySelectorAll: () => [report],
    createElement: () => new FakeElement(),
    head: { append: () => {} },
  });
  vi.stubGlobal('localStorage', storage);
  vi.stubGlobal('requestAnimationFrame', (run: () => void) => run());
  vi.stubGlobal('innerWidth', 1000);
  new HuntReportColumnsController(
    settings as unknown as PageSettings,
    { onChangedFrame: (listener: () => void) => (onFrame = listener) } as unknown as DomObserver,
  ).init();
  const frame = () => onFrame();
  const button = () => header.querySelector('.falconer-report-columns');
  const columns = () => body.children.map((column) => column.children);

  return { blocks, body, report, settings, storage, frame, button, columns };
}

describe('HuntReportColumnsController', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('starts in one column, with one button', () => {
    const { frame, body, blocks, button } = start();

    frame();
    frame();

    expect(body.children).toEqual(blocks);
    expect(button()?.title).toBe('Three-column layout');
  });

  it('puts each block in its column, and back in order', () => {
    const { frame, body, blocks, report, button, columns, storage } = start();
    const [head, stats, kills, damage, loot, supplies] = blocks;
    frame();

    button()?.click();
    frame();

    expect(columns()).toEqual([[head, stats, kills], [damage, supplies], [loot]]);
    expect(report.classList.contains('falconer-report-wide')).toBe(true);
    expect(storage.setItem).toHaveBeenCalledWith('falconer.huntReportColumns', '1');

    button()?.click();

    expect(body.children).toEqual(blocks);
    expect(report.classList.contains('falconer-report-wide')).toBe(false);
  });

  it('goes back to the game report when the setting is off', () => {
    const { frame, body, blocks, settings, button } = start('1');
    frame();
    expect(body.children).toHaveLength(3);

    settings.current.huntReportColumns = false;
    frame();

    expect(body.children).toEqual(blocks);
    expect(button()).toBeNull();
  });

  it('moves a widened window back by what sticks out on the right', () => {
    const { frame, report, button } = start();
    report.right = 1100;
    report.offsetLeft = 500;
    frame();

    button()?.click();

    expect(report.style.left).toBe('392px');
  });
});
