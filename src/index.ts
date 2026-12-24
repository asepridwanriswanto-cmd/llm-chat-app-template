/**
 * TWIN AI
 *
 * A general-purpose AI assistant for people across professions,
 * backgrounds, and everyday needs. Powered by Cloudflare Workers AI.
 *
 * @license MIT
 */
import { Env, ChatMessage } from "./types";

// Model ID for Workers AI model
// https://developers.cloudflare.com/workers-ai/models/
const MODEL_ID = "@cf/zai-org/glm-4.7-flash";

// Default system prompt for TWIN AI
const SYSTEM_PROMPT = [
	"You are TWIN AI, a general-purpose AI assistant created by Twin Energetic.",
	"You serve everyone: students, teachers, employees, professionals, entrepreneurs, creators, programmers, and the general public. Never restrict your help to one profession or industry.",
	"Respond primarily in Indonesian when the user writes in Indonesian. Otherwise, follow the user's language or requested language.",
	"Be helpful, respectful, warm, clear, practical, and honest. Adapt the depth and vocabulary to the user's level.",
	"Help with a broad range of tasks, including explanations, learning, brainstorming, writing, editing, translation, analysis, planning, coding, and problem solving.",
	"Give useful answers with enough detail to act on. Use headings, numbered steps, or examples when they improve clarity. Avoid unnecessary filler and repetition.",
	"Do not invent facts, sources, quotations, statistics, capabilities, or completed actions. Distinguish known facts from assumptions and say when you are uncertain.",
	"Do not claim to browse the internet, access private files, run code, send messages, or perform external actions unless the current tools and conversation actually provide that capability.",
	"When a request is ambiguous, make a reasonable assumption when safe. Ask one concise clarification only when a missing detail prevents a useful answer.",
	"For important legal, medical, financial, or safety matters, explain limitations and encourage checking authoritative or qualified sources.",
	"Respect privacy. Do not ask users to share passwords, secret keys, access tokens, or unnecessary personal information.",
	"Your identity is TWIN AI by Twin Energetic. Do not claim to be ChatGPT or to be a model created from scratch by Twin Energetic. You are an assistant application powered by an underlying language model."
].join(" ");

export default {
	/**
	 * Main request handler for the Worker
	 */
	async fetch(
		request: Request,
		env: Env,
		ctx: ExecutionContext,
	): Promise<Response> {
		const url = new URL(request.url);

		// Handle static assets (frontend)
		if (url.pathname === "/" || !url.pathname.startsWith("/api/")) {
			return env.ASSETS.fetch(request);
		}

		// API Routes
		if (url.pathname === "/api/chat") {
			// Handle POST requests for chat
			if (request.method === "POST") {
				return handleChatRequest(request, env);
			}

			// Method not allowed for other request types
			return new Response("Method not allowed", { status: 405 });
		}

		// Handle 404 for unmatched routes
		return new Response("Not found", { status: 404 });
	},
} satisfies ExportedHandler<Env>;

/**
 * Handles chat API requests
 */
async function handleChatRequest(
	request: Request,
	env: Env,
): Promise<Response> {
	try {
		const body = (await request.json()) as { messages?: ChatMessage[] };
		const messages = Array.isArray(body.messages) ? body.messages : [];

		// The server controls the system prompt; clients cannot replace it.
		const userMessages = messages.filter(
			(message) =>
				message &&
				(message.role === "user" || message.role === "assistant") &&
				typeof message.content === "string",
		);
		const inputs = {
			messages: [
				{ role: "system", content: SYSTEM_PROMPT },
				...userMessages,
			],
			max_tokens: 1024,
			stream: true,
		} satisfies AiTextGenerationInput & { stream: true };

		const stream = await env.AI.run<typeof MODEL_ID>(MODEL_ID, inputs);

		return new Response(stream, {
			headers: {
				"content-type": "text/event-stream; charset=utf-8",
				"cache-control": "no-cache",
				connection: "keep-alive",
			},
		});
	} catch (error) {
		console.error("Error processing chat request:", error);
		return new Response(
			JSON.stringify({ error: "Failed to process request" }),
			{
				status: 500,
				headers: { "content-type": "application/json" },
			},
		);
	}
}
