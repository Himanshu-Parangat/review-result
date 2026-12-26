type Prettify<ObjectType extends object> = {
	[Key in keyof ObjectType]: ObjectType[Key];
} & {};

type ValidConstraints = Partial<{
	minValue: number;
	maxValue: number;
	exactValue: number;
	allowedLiteralValue: readonly [string, ...string[]];
	exactLiteralValue: string;
	allowedCharacter: string;
	defaultBooleanValue: boolean;
	defaultNumberValue: number;
}>;

export type { Prettify, ValidConstraints };
