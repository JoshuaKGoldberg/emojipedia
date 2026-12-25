import { ClientError } from "graphql-request";
import { setTimeout } from "node:timers/promises";

const retryDelays = [1000, 2000, 4000];

/**
 * Runs a request, trying again after increasing delays if it fails for a likely temporary reason.
 */
export async function retryRequest<T>(makeRequest: () => Promise<T>) {
	for (const delay of retryDelays) {
		try {
			return await makeRequest();
		} catch (error) {
			if (!isLikelyTemporary(error)) {
				throw error;
			}
		}

		await setTimeout(delay);
	}

	return await makeRequest();
}

function isLikelyTemporary(error: unknown) {
	// Errors other than ClientError mean no usable response was received, such as from a DNS failure.
	return (
		!(error instanceof ClientError) ||
		error.response.status === 429 ||
		error.response.status >= 500
	);
}
