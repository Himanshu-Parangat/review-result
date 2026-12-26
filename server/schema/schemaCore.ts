import type { ValidConstraints } from "@server/shared/types.ts";

const coreConstraints = {
	id: {
		exactValue: 25,
		allowedCharacter: "a-zA-Z0-9",
	},
	label: {
		minValue: 4,
		maxValue: 80,
		allowedCharacter: "a-zA-Z0-9_-",
	},
	labelShard: {
		exactValue: 6,
	},
} as const satisfies Record<string, ValidConstraints>;

export { coreConstraints };
