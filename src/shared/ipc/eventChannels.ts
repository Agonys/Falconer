/**
 * Messages the main process pushes to the window, by channel name, with their payload. None yet:
 * the first ones are the slot snapshots (step E1).
 */
export type EventChannels = Record<never, never>;

export type EventChannel = keyof EventChannels;

export type EventPayload<Channel extends EventChannel> = EventChannels[Channel];
