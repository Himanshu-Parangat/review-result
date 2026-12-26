import { coreConstraints } from "@server/schema/schemaCore.ts";
import { customAlphabet } from "nanoid";

const nanoid = customAlphabet(
	// biome-ignore lint/security/noSecrets: Not a secret, meant for nanoid custom alphabet
	"0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz",
);

function generateId(idLength: number = coreConstraints.id.exactValue) {
	return nanoid(Math.max(1, idLength));
}

const labelSeparator = "-"; // or "-", ".", etc.

const escapedSeparator = labelSeparator.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");

const removeLeadingSeparators = new RegExp(`^${escapedSeparator}+`, "gu");
const removeTrailingSeparators = new RegExp(`${escapedSeparator}+$`, "gu");
const repeatedSeparators = new RegExp(`${escapedSeparator}{2,}`, "gu");

const disallowedLabelCharactersRegex = new RegExp(
	`[^${coreConstraints.label.allowedCharacter}]+`,
	"gu",
);

function slugify(input: string, maxLength: number) {
	return input
		.normalize("NFKD") // Normalize unicode characters
		.replace(/[\u0300-\u036f]/gu, "") // Strip accents
		.replace(disallowedLabelCharactersRegex, labelSeparator)
		.replace(repeatedSeparators, labelSeparator)
		.replace(removeLeadingSeparators, "")
		.slice(0, maxLength)
		.replace(removeTrailingSeparators, "")
		.toLowerCase();
}

function generateLabel({
	input,
	customFallback = "DefaultLabel",
	mode = "label-shard",
}: {
	input: string;
	customFallback?: string;
	mode?: "label" | "label-shard";
}) {
	let trimLabelLength = coreConstraints.label.maxValue;

	if (mode === "label-shard") {
		trimLabelLength =
			coreConstraints.label.maxValue -
			(coreConstraints.labelShard.exactValue + labelSeparator.length);
	}

	const slug =
		slugify(input, trimLabelLength) || slugify(customFallback, trimLabelLength);

	if (mode === "label") {
		return slug;
	}

	return `${slug}${labelSeparator}${generateId(coreConstraints.labelShard.exactValue)}`;
}

export { generateId, generateLabel };
