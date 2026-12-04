import type { Assessment } from "@src/schema/schemaAssessment";
import type { Config } from "@src/schema/schemaConfig";
import type { Result } from "@src/shared/errorHelper";
import type { SubsetOf } from "@src/shared/types";

interface DbError {
	reason: "conflict" | "retryable" | "invalid" | "fatal" | "unknown";
	cause: string;
	dialect: SubsetOf<Config["dbMode"], "sqlite" | "mssql">;
}

interface SupportedDbOperations {
	assessment: {
		get: (assessmentId: Assessment["assessmentId"]) => Promise<Result<Assessment | null, DbError>>;
		getMany: (options: {
			limit?: number;
			offset?: number;
		}) => Promise<Result<Assessment[], DbError>>;
		insert: (assessment: Assessment) => Promise<Result<Assessment, DbError>>;
	};
}

export type { DbError, SupportedDbOperations };
