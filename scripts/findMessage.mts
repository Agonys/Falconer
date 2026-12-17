/**
 * Prints what the local message catalog says about one game message: its shape, an example and
 * the messages that answer it. Reads docs/protocol/messages.md instead of the whole 190 KB of it.
 * The catalog is tracked in git and written only by `pnpm message-catalog`
 * (docs/guides/game-messages.md).
 *
 *   pnpm find-message authenticate          the sections for that type
 *   pnpm find-message loot                  no type is called that: lists the types containing it
 *   pnpm find-message --file other.md <type>
 */
import { existsSync, readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { findMessageTypes, readMessageSections } from './readMessageSections.mts';

const { values: options, positionals } = parseArgs({
  allowPositionals: true,
  options: { file: { type: 'string', default: 'docs/protocol/messages.md' } },
});

const [type] = positionals;
if (!type) {
  console.error('Usage: pnpm find-message <message type or part of one>');
  process.exit(1);
}

if (!existsSync(options.file)) {
  console.error(`${options.file} is missing: build it with pnpm message-catalog`);
  process.exit(1);
}

const catalog = readFileSync(options.file, 'utf8');
const sections = readMessageSections(catalog, type);

if (sections.length) {
  for (const section of sections) console.log(`[${section.group}]\n${section.text}\n`);
} else {
  const similar = findMessageTypes(catalog, type);
  console.log(similar.length ? `No "${type}". Types containing it:` : `No message like "${type}"`);
  for (const name of similar) console.log(`  ${name}`);
}
