export const LOGS_FOLDER_NAME = 'logs';

export const RECENT_LOG_FILE_NAME = 'recent.log';

export const CRASH_LOG_FILE_PREFIX = 'crash-';

/** Crash logs kept; older ones are deleted on start. */
export const MAX_CRASH_LOG_FILES = 10;

/** When recent.log grows past this, its oldest half goes. */
export const MAX_LOG_FILE_BYTES = 5 * 1024 * 1024;

export const MAX_LOG_MESSAGE_LENGTH = 10_000;
