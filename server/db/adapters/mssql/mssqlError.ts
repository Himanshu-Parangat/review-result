/** biome-ignore-all lint/style/noMagicNumbers: mssql error codes */
import type { DbError } from "@server/db/dbOperations.ts";
import { DrizzleQueryError } from "drizzle-orm";
import { type MSSQL_ERROR_CODE, MSSQLError, RequestError } from "mssql";

const dialect = "mssql";

const MSSQL_CONFLICT = new Set([
	2627, // unique constraint / PK violation
	2601, // duplicate key in unique index
]);

const MSSQL_INVALID = new Set([
	515, // NULL into NOT NULL column
	547, // FK / CHECK constraint conflict
	8152, // string or binary data would be truncated
	2628, // string truncated (SQL 2019+)
	245, // conversion failed (varchar -> int)
	241, // conversion failed (date/time from string)
	242, // varchar -> datetime out-of-range value
	8114, // error converting data type
	8115, // arithmetic overflow
	220, // arithmetic overflow (smallint etc.)
]);

const MSSQL_RETRYABLE = new Set([
	1204, // lock resource unavailable
	1205, // deadlock victim
	1222, // lock request timeout
	10_928, // resource limit reached (Azure)
	10_929, // resource limit reached (Azure)
	40_143, // Azure transient
	40_197, // Azure transient
	40_501, // Azure throttling
	40_540, // Azure transient
	40_613, // Azure failover
	49_918, // Azure throttling
	49_919, // Azure throttling
	49_920, // Azure throttling
]);

const MSSQL_FATAL = new Set([
	207, // invalid column name (schema mismatch)
	208, // invalid object name (schema mismatch)
	229, // permission denied
	230, // permission denied
	262, // permission denied
	297, // permission denied
	823, // I/O error
	824, // I/O / corruption
	825, // I/O retry
	1101, // filegroup full
	1105, // disk full
	9002, // transaction log full
]);

// Severity 20+ means the server is terminating the connection or process.
const FATAL_SEVERITY = 20;

function mapRequestErrors(error: RequestError): DbError {
	const cause = error.message;
	const { number: errorNumber } = error;

	if (typeof errorNumber === "number") {
		if (MSSQL_CONFLICT.has(errorNumber)) {
			return { reason: "conflict", cause, dialect };
		}
		if (MSSQL_INVALID.has(errorNumber)) {
			return { reason: "invalid", cause, dialect };
		}
		if (MSSQL_RETRYABLE.has(errorNumber)) {
			return { reason: "retryable", cause, dialect };
		}
		if (MSSQL_FATAL.has(errorNumber)) {
			return { reason: "fatal", cause, dialect };
		}
	}

	if (Number(error.class) >= FATAL_SEVERITY) {
		return { reason: "fatal", cause, dialect };
	}

	return { reason: "unknown", cause, dialect };
}

function unwrapError(error: unknown) {
	if (error instanceof DrizzleQueryError) {
		return error.cause;
	}
	return error;
}

function mapMssqlError(error: unknown): DbError {
	const originalError = unwrapError(error);

	if (!(originalError instanceof MSSQLError)) {
		return { reason: "unknown", cause: String(originalError), dialect };
	}

	const cause = originalError.message;

	// biome-ignore lint/nursery/noUnsafeTypeAssertion: The MSSQL driver emits additional error codes not included in `MSSQL_ERROR_CODE`.
	const code = originalError.code as
		| MSSQL_ERROR_CODE
		| "EPARAM"
		| "ENAME"
		| "EJSON";

	switch (code) {
		case "EREQUEST":
			if (originalError instanceof RequestError) {
				return mapRequestErrors(originalError);
			}
			return { reason: "unknown", cause, dialect };

		case "ETIMEOUT":
		case "ESOCKET":
		case "ECONNCLOSED":
			return { reason: "retryable", cause, dialect };

		case "EARGS":
		case "EINJECT":
		case "EPARAM": // client-side parameter validation failed (value doesn't fit declared type)
			return { reason: "invalid", cause, dialect };

		case "ELOGIN":
		case "EDRIVER":
		case "EINSTLOOKUP":
		case "ENOCONN":
		case "ENOTOPEN":
		case "EALREADYCONNECTED":
		case "EALREADYCONNECTING":
		case "ENOTBEGUN":
		case "EALREADYBEGUN":
		case "EREQINPROG":
		case "EALREADYPREPARED":
		case "ENOTPREPARED":
		case "ENAME": // bulk() misuse (missing table name or table variable), a bug in calling code
			return { reason: "fatal", cause, dialect };
		// case "EABORT":
		// case "ECANCEL":
		// case "EJSON": // only reachable with parseJSON: true; FOR JSON result failed to parse
		default:
			return { reason: "unknown", cause, dialect };
	}
}

export { mapMssqlError };
