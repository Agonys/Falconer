/**
 * The sections of a message catalog (docs/protocol/messages.md, built by `pnpm message-catalog`)
 * that describe one message type: its shape, an example and the replies. A type can appear under
 * both "From the server" and "From the client", so there can be two.
 */

export interface MessageSection {
  /** The catalog's `##` heading it sits under, such as "From the client". */
  group: string;
  text: string;
}

export function readMessageSections(catalog: string, type: string): MessageSection[] {
  const heading = `### \`${type}\``;
  const sections: MessageSection[] = [];
  let group = '';
  let current: string[] | null = null;

  for (const line of catalog.split('\n')) {
    if (line.startsWith('## ')) group = line.slice(3).trim();
    if (line.startsWith('## ') || line.startsWith('### ')) current = null;
    if (line === heading) {
      current = [];
      sections.push({ group, text: '' });
    }
    if (current) current.push(line);
    if (current && sections.length) sections[sections.length - 1].text = current.join('\n').trim();
  }

  return sections;
}

/** Types in the catalog whose name contains `part`, for a "did you mean" when none match. */
export function findMessageTypes(catalog: string, part: string): string[] {
  const types = [...catalog.matchAll(/^### `([^`]+)`$/gm)].map((match) => match[1]);

  return [...new Set(types)].filter((type) => type.includes(part));
}
