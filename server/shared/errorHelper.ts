type Result<DataType, ErrorType = unknown> =
	{ success: true; data: DataType } | { success: false; error: ErrorType };

type Task<ArgumentsType extends unknown[], ReturnType> = (
	...args: ArgumentsType
) => ReturnType;

function safeSync<
	ArgumentsTypes extends unknown[],
	ReturnType,
	ErrorType = unknown,
>(
	fn: Task<ArgumentsTypes, ReturnType>,
	errorHandler?: (error: unknown) => ErrorType,
) {
	return (...args: ArgumentsTypes): Result<ReturnType, ErrorType> => {
		try {
			return { success: true, data: fn(...args) };
		} catch (error) {
			if (errorHandler) {
				return { success: false, error: errorHandler(error) };
			}

			// biome-ignore lint/nursery/noUnsafeTypeAssertion: avoids function overloads; ErrorType is unknown by default and comes from errorHandler when one is passed
			return { success: false, error: error as ErrorType };
		}
	};
}

function safeAsync<
	ArgumentsType extends unknown[],
	ReturnType,
	ErrorType = unknown,
>(
	fn: Task<ArgumentsType, Promise<ReturnType>>,
	errorHandler?: (error: unknown) => ErrorType,
) {
	return async (
		...args: ArgumentsType
	): Promise<Result<ReturnType, ErrorType>> => {
		try {
			return { success: true, data: await fn(...args) };
		} catch (error) {
			if (errorHandler) {
				return { success: false, error: errorHandler(error) };
			}

			// biome-ignore lint/nursery/noUnsafeTypeAssertion: avoids function overloads; ErrorType is unknown by default and comes from errorHandler when one is passed
			return { success: false, error: error as ErrorType };
		}
	};
}

export { type Result, safeAsync, safeSync };
