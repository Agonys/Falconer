import type { GuildAction } from '@shared/views/Guild';

/** The question a click asks first, before anything is sent. */
export interface GuildPrompt {
  title: string;
  hint: string;
  confirmLabel: string;
  isDanger?: boolean;
  field?: {
    label: string;
    isAmount?: boolean;
    initial?: string;
    /** The most an amount may be. */
    max?: number;
    maxLength: number;
    /** Only this text confirms. */
    required?: string;
  };
  /** The action for what was typed; an amount as digits only. */
  toAction: (value: string) => GuildAction;
}

/** What the tabs do with a click: send it, or ask first. */
export interface GuildClicks {
  send: (action: GuildAction) => void;
  ask: (prompt: GuildPrompt) => void;
}

/** Whether what was typed can be sent. */
export function isPromptReady({ field }: GuildPrompt, typed: string): boolean {
  if (!field) return true;

  const value = typed.trim();
  if (field.required !== undefined) return value === field.required;
  if (!field.isAmount) return value !== '';

  const amount = readAmount(value);

  return Number.isSafeInteger(amount) && amount >= 1 && amount <= (field.max ?? amount);
}

/** `1,250,000` and `1.250.000` are the same amount. */
export function readAmount(typed: string): number {
  return Number.parseInt(typed.replace(/\D/g, ''), 10);
}
