import { ClientError } from "graphql-request";
import { describe, expect, it, vi } from "vitest";

import { retryRequest } from "./retryRequest.ts";

const mockSetTimeout = vi.fn();

vi.mock("node:timers/promises", () => ({
	get setTimeout() {
		return mockSetTimeout;
	},
}));

const createClientError = (status: number) =>
	new ClientError({ body: "", headers: new Headers(), status }, { query: "" });

describe(retryRequest, () => {
	it("doesn't retry when the first request succeeds", async () => {
		const makeRequest = vi.fn().mockResolvedValueOnce("success");

		await expect(retryRequest(makeRequest)).resolves.toBe("success");

		expect(makeRequest).toHaveBeenCalledTimes(1);
		expect(mockSetTimeout).not.toHaveBeenCalled();
	});

	it.each([
		["a 429 response", createClientError(429)],
		["a 503 response", createClientError(503)],
		["a network failure", new Error("getaddrinfo ENOTFOUND")],
	])("retries after %s", async (_, error) => {
		const makeRequest = vi
			.fn()
			.mockRejectedValueOnce(error)
			.mockResolvedValueOnce("success");

		await expect(retryRequest(makeRequest)).resolves.toBe("success");

		expect(makeRequest).toHaveBeenCalledTimes(2);
		expect(mockSetTimeout.mock.calls).toEqual([[1000]]);
	});

	it.each([
		["a 200 response containing GraphQL errors", createClientError(200)],
		["a 404 response", createClientError(404)],
	])("doesn't retry after %s", async (_, error) => {
		const makeRequest = vi.fn().mockRejectedValueOnce(error);

		await expect(retryRequest(makeRequest)).rejects.toBe(error);

		expect(makeRequest).toHaveBeenCalledTimes(1);
		expect(mockSetTimeout).not.toHaveBeenCalled();
	});

	it("throws the last error when every retry fails", async () => {
		const error = createClientError(503);
		const makeRequest = vi.fn().mockRejectedValue(error);

		await expect(retryRequest(makeRequest)).rejects.toBe(error);

		expect(makeRequest).toHaveBeenCalledTimes(4);
		expect(mockSetTimeout.mock.calls).toEqual([[1000], [2000], [4000]]);
	});
});
