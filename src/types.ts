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
