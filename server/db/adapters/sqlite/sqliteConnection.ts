import { config } from "@server/config";
import { ensureWritableParentDirectory } from "@server/shared/filesystem";

function resolveSqliteDatabasePath() {
	if (config.dbMode === "memory") {
		return ":memory:";
	}

	return ensureWritableParentDirectory(config.sqliteDbPath);
}

export { resolveSqliteDatabasePath };
