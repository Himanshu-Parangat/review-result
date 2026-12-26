import { SQLiteError } from "bun:sqlite";
import type { DbError } from "@server/db/dbOperations.ts";
import { DrizzleQueryError } from "drizzle-orm";

const SQLITE_CONFLICT = new Set([
	"SQLITE_CONSTRAINT_PRIMARYKEY",
	"SQLITE_CONSTRAINT_UNIQUE",
	"SQLITE_CONSTRAINT_ROWID",
]);

const SQLITE_INVALID = new Set([
	"SQLITE_CONSTRAINT",
	"SQLITE_CONSTRAINT_NOTNULL",
	"SQLITE_CONSTRAINT_CHECK",
	"SQLITE_CONSTRAINT_FOREIGNKEY",
	"SQLITE_CONSTRAINT_DATATYPE",
	"SQLITE_CONSTRAINT_TRIGGER",
	"SQLITE_CONSTRAINT_FUNCTION",
	"SQLITE_CONSTRAINT_COMMITHOOK",
	"SQLITE_CONSTRAINT_VTAB",
	"SQLITE_CONSTRAINT_PINNED",
	"SQLITE_MISMATCH",
	"SQLITE_TOOBIG",
	"SQLITE_RANGE",
]);

const SQLITE_RETRYABLE = new Set([
	"SQLITE_BUSY",
	"SQLITE_BUSY_RECOVERY",
	"SQLITE_BUSY_SNAPSHOT",
	"SQLITE_BUSY_TIMEOUT",
	"SQLITE_LOCKED",
	"SQLITE_LOCKED_SHAREDCACHE",
	"SQLITE_LOCKED_VTAB",
	"SQLITE_INTERRUPT",
	"SQLITE_PROTOCOL",
	"SQLITE_SCHEMA",
]);

const SQLITE_FATAL = new Set([
	"SQLITE_CORRUPT",
	"SQLITE_CORRUPT_VTAB",
	"SQLITE_CORRUPT_SEQUENCE",
	"SQLITE_CORRUPT_INDEX",
	"SQLITE_NOTADB",
	"SQLITE_READONLY",
	"SQLITE_CANTOPEN",
	"SQLITE_FULL",
	"SQLITE_NOMEM",
	"SQLITE_MISUSE",
	"SQLITE_AUTH",
	"SQLITE_FORMAT",
	"SQLITE_NOLFS",
	"SQLITE_NOTFOUND",
	"SQLITE_EMPTY",
	"SQLITE_INTERNAL",
	"SQLITE_PERM",
	"SQLITE_ABORT",
]);

function mapSqliteError(error: unknown): DbError {
	const dialect = "sqlite";

	if (
		error instanceof DrizzleQueryError &&
		error.cause instanceof SQLiteError
	) {
		const code = error.cause.code ?? "";
		const cause = String(error.cause.message);

		if (SQLITE_CONFLICT.has(code)) {
			return { reason: "conflict", cause, dialect };
		}

		if (SQLITE_INVALID.has(code)) {
			return { reason: "invalid", cause, dialect };
		}

		if (
			SQLITE_RETRYABLE.has(code) ||
			code.startsWith("SQLITE_BUSY_") ||
			code.startsWith("SQLITE_LOCKED_")
		) {
			return { reason: "retryable", cause, dialect };
		}

		if (
			SQLITE_FATAL.has(code) ||
			code.startsWith("SQLITE_IOERR") ||
			code.startsWith("SQLITE_READONLY_") ||
			code.startsWith("SQLITE_CANTOPEN_") ||
			code.startsWith("SQLITE_CORRUPT_")
		) {
			return { reason: "fatal", cause, dialect };
		}
	}

	if (error instanceof Error) {
		return { reason: "unknown", cause: String(error.message), dialect };
	}

	return { reason: "unknown", cause: String(error), dialect };
}

export { mapSqliteError };
