/**
 * `failed`: our code threw while working on it. `unread`: a handler couldn't read its shape.
 */
export type MessageProblemKind = 'failed' | 'unread';

/** What may be logged of one: never anything the message held. */
export interface MessageProblem {
  kind: MessageProblemKind;
  /** The message's type, or what ran because of one (`sheet check`). */
  type: string;
  /** How many of this kind and type since the app started. */
  count: number;
  /** A failed one's error: its name and where it was thrown, without its text. */
  error?: string;
}

export type MessageProblemReporter = (problem: MessageProblem) => void;

const STACK_LINES = 5;

/** An error's text may quote the message: only its name and stack frames are kept. */
function describeError(error: unknown): string {
  if (!(error instanceof Error)) return `threw a ${typeof error}`;

  const frames = (error.stack ?? '').split('\n').filter((line) => /^\s+at /.test(line));

  return [error.name, ...frames.slice(0, STACK_LINES)].join('\n');
}

/** The first one, then every tenfold: one that keeps coming adds a handful of lines. */
function isReportedCount(count: number): boolean {
  return Number.isInteger(Math.log10(count));
}

/**
 * Counts the game messages that went wrong, by kind and type, and reports them rate limited. One
 * message's trouble stays its own: the next message, and the other characters, go on.
 */
export class MessageProblems {
  private readonly counts = new Map<string, number>();
  /** Set by main, which has the log. */
  report: MessageProblemReporter = () => {};

  /** Runs `work`, counting what it throws instead of letting it out. */
  guard(type: string, work: () => void): void {
    try {
      work();
    } catch (error) {
      this.add('failed', type, error);
    }
  }

  add(kind: MessageProblemKind, type: string, error?: unknown): void {
    const key = `${kind} ${type}`;
    const count = (this.counts.get(key) ?? 0) + 1;
    this.counts.set(key, count);
    if (!isReportedCount(count)) return;

    this.report({ kind, type, count, ...(kind === 'failed' && { error: describeError(error) }) });
  }
}

/** The app's one count, shared by every character's messages. */
export const messageProblems = new MessageProblems();
