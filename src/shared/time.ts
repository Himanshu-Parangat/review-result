const MILLISECOND = 1;
const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const UNITS: Record<string, number> = {
	ms: MILLISECOND,
	msec: MILLISECOND,
	millisecond: MILLISECOND,
	milliseconds: MILLISECOND,
	s: SECOND,
	sec: SECOND,
	secs: SECOND,
	second: SECOND,
	seconds: SECOND,
	m: MINUTE,
	min: MINUTE,
	mins: MINUTE,
	minute: MINUTE,
	minutes: MINUTE,
	h: HOUR,
	hr: HOUR,
	hrs: HOUR,
	hour: HOUR,
	hours: HOUR,
	d: DAY,
	day: DAY,
	days: DAY,
};

const VALID_DURATION = /^(?:\s*\d+(?:\.\d+)?\s*[a-z]+)+$/u;
const DURATION_PART = /(?<num>\d+(?:\.\d+)?)\s*(?<unit>[a-z]+)/gu;

/** "2h 30m", "3 min", "1 day 4 hours", "500ms" -> milliseconds */
function parseDuration(input: string): number {
	const text = input.toLowerCase().trim();

	if (!VALID_DURATION.test(text)) {
		throw new Error(`Invalid duration: "${input}"`);
	}

	let total = 0;
	for (const match of text.matchAll(DURATION_PART)) {
		const { num = "", unit = "" } = match.groups ?? {};
		const ms = UNITS[unit];
		if (ms === undefined) {
			throw new Error(`Unknown unit "${unit}" in "${input}"`);
		}
		total += Number(num) * ms;
	}
	return Math.round(total);
}

export { parseDuration };
