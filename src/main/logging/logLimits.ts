export const LOGS_FOLDER_NAME = 'logs';

export const RECENT_LOG_FILE_NAME = 'recent.log';

export const CRASH_LOG_FILE_PREFIX = 'crash-';

/** A session that stopped without a crash: killed, ended from outside, a power cut. */
export const ENDED_LOG_FILE_PREFIX = 'ended-';

/** Beside recent.log once its session has crashed: the next start keeps it as a crash log. */
export const CRASH_MARKER_FILE_NAME = 'recent.crashed';

/** Crash logs kept; older ones are deleted on start. */
export const MAX_CRASH_LOG_FILES = 10;

/** Ended logs kept, counted apart so they never push a crash log out. */
export const MAX_ENDED_LOG_FILES = 5;

/** When recent.log grows past this, its oldest half goes. */
export const MAX_LOG_FILE_BYTES = 5 * 1024 * 1024;

export const MAX_LOG_MESSAGE_LENGTH = 10_000;
