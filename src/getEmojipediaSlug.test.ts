import { describe, expect, it } from "vitest";

import { getEmojipediaSlug } from "./getEmojipediaSlug.ts";

describe(getEmojipediaSlug, () => {
	it("returns the alias when the slug has an alias", () => {
		const slug = "ginger-root";

		const actual = getEmojipediaSlug(slug);

		expect(actual).toBe("ginger");
	});

	it("returns the slug with underscores when the emoji faces right", () => {
		const slug = "person-walking-facing-right";

		const actual = getEmojipediaSlug(slug);

		expect(actual).toBe("person_walking_facing_right");
	});

	it("returns the original slug when it doesn't have a known aliases", () => {
		const slug = "ginger";

		const actual = getEmojipediaSlug(slug);

		expect(actual).toBe(slug);
	});
});
