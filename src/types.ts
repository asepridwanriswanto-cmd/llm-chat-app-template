/**
 * Type definitions for the LLM chat application.
 */

export interface Env {
	/**
	 * Binding for the Workers AI API.
	 */
	AI: Ai;

	/**
	 * Binding for the TWIN AI conversation and account database.
	 */
	DB: D1Database;

	/** Secret used to sign and encrypt authentication sessions. */
	BETTER_AUTH_SECRET: string;

	/** API key used to send transactional email through Resend. */
	RESEND_API_KEY: string;

	/** Optional Google OAuth credentials. Configure as Worker secrets. */
	GOOGLE_CLIENT_ID?: string;
	GOOGLE_CLIENT_SECRET?: string;

	/** Optional Apple web OAuth credentials. Configure as Worker secrets. */
	APPLE_CLIENT_ID?: string;
	APPLE_TEAM_ID?: string;
	APPLE_KEY_ID?: string;
	APPLE_PRIVATE_KEY?: string;

	/** Optional daily estimated Workers AI neuron budget for TWIN AI (default: 8000). */
	TWIN_AI_DAILY_NEURON_BUDGET?: string;

	/**
	 * Binding for static assets.
	 */
	ASSETS: { fetch: (request: Request) => Promise<Response> };
}

/**
 * Represents a chat message.
 */
export interface ChatMessage {
	role: "system" | "user" | "assistant";
	content: string;
}
