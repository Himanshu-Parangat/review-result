import { config } from "@server/config.ts";
import { ensureWritableParentDirectory } from "@server/shared/filesystem.ts";

function resolveSqliteDatabasePath() {
	if (config.dbMode === "memory") {
		return ":memory:";
	}

	return ensureWritableParentDirectory(config.sqliteDbPath);
}

export { resolveSqliteDatabasePath };
