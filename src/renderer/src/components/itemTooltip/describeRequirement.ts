import type { ItemRequirement } from '@shared/views/Cyclopedia';
import type { Wearer } from './wearerContext';

export interface RequirementPart {
  text: string;
  /** The character on screen doesn't have it. */
  isUnmet: boolean;
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function describeVocations(vocations: string[], wearer: Wearer | null): RequirementPart {
  const isKnown = wearer !== null && wearer.vocation !== 'None';
  const own = wearer?.vocation.toLowerCase() ?? '';
  const isUnmet = isKnown && !vocations.some((vocation) => own.includes(vocation));
  const text = vocations.length > 0 ? vocations.map(capitalize).join(', ') : 'Vocation: none';

  return { text, isUnmet };
}

/** What wearing an item takes; without a `wearer` nothing is unmet. */
export function describeRequirement(
  requirement: ItemRequirement | undefined,
  wearer: Wearer | null,
): RequirementPart[] {
  if (!requirement) return [];

  const { level, vocations } = requirement;
  const parts: RequirementPart[] = [];
  if (level) {
    const ownLevel = wearer?.level ?? null;
    parts.push({ text: `Level ${level}`, isUnmet: ownLevel !== null && ownLevel < level });
  }
  if (vocations) parts.push(describeVocations(vocations, wearer));

  return parts;
}
