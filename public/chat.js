/**
 * TWIN AI frontend
 * Handles chat history, prompt suggestions, and streamed Workers AI responses.
 */

const chatWindow = document.getElementById("chat-window");
const chatMessages = document.getElementById("chat-messages");
const welcomeScreen = document.getElementById("welcome-screen");
const userInput = document.getElementById("user-input");
const sendButton = document.getElementById("send-button");
const newChatButton = document.getElementById("new-chat-button");
const typingIndicator = document.getElementById("typing-indicator");

let chatHistory = [];
let isProcessing = false;

userInput.addEventListener("input", function () {
	this.style.height = "auto";
	this.style.height = Math.min(this.scrollHeight, 145) + "px";
});

userInput.addEventListener("keydown", function (event) {
	if (event.key === "Enter" && !event.shiftKey) {
		event.preventDefault();
		sendMessage();
	}
});

sendButton.addEventListener("click", sendMessage);
newChatButton.addEventListener("click", startNewChat);

document.querySelectorAll(".suggestion-card").forEach(function (button) {
	button.addEventListener("click", function () {
		if (isProcessing) return;
		userInput.value = button.dataset.prompt || "";
		userInput.focus();
		sendMessage();
	});
});

function startNewChat() {
	if (isProcessing) return;
	chatHistory = [];
	chatMessages.replaceChildren();
	welcomeScreen.classList.remove("hidden");
	typingIndicator.classList.remove("visible");
	userInput.value = "";
	userInput.style.height = "auto";
	userInput.focus();
	chatWindow.scrollTop = 0;
}

function createMessage(role, content) {
	const wrapper = document.createElement("div");
	wrapper.className = "message " + (role === "user" ? "user-message" : "assistant-message");

	const label = document.createElement("span");
	label.className = "message-label";
	label.textContent = role === "user" ? "Kamu" : "TWIN AI";

	const bubble = document.createElement("div");
	bubble.className = "message-bubble";

	const paragraph = document.createElement("p");
	paragraph.textContent = content || "";

	bubble.appendChild(paragraph);
	wrapper.appendChild(label);
	wrapper.appendChild(bubble);
	chatMessages.appendChild(wrapper);
	chatWindow.scrollTop = chatWindow.scrollHeight;

	return paragraph;
}

async function sendMessage() {
	const message = userInput.value.trim();
	if (!message || isProcessing) return;

	isProcessing = true;
	userInput.disabled = true;
	sendButton.disabled = true;
	welcomeScreen.classList.add("hidden");

	createMessage("user", message);
	chatHistory.push({ role: "user", content: message });

	userInput.value = "";
	userInput.style.height = "auto";
	typingIndicator.classList.add("visible");

	const assistantText = createMessage("assistant", "");

	try {
		const response = await fetch("/api/chat", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ messages: chatHistory }),
		});

		if (!response.ok) {
			let detail = "";
			try {
				detail = await response.text();
			} catch (_) {
				// Keep the user-facing error simple if the response body is unavailable.
			}
			throw new Error("Chat API returned " + response.status + (detail ? ": " + detail.slice(0, 300) : ""));
		}
		if (!response.body) throw new Error("Response body is unavailable.");

		const reader = response.body.getReader();
		const decoder = new TextDecoder();
		let buffer = "";
		let responseText = "";
		let streamFinished = false;

		function renderResponse() {
			assistantText.textContent = responseText;
			chatWindow.scrollTop = chatWindow.scrollHeight;
		}

		function processEvent(data) {
			if (!data || data === "[DONE]") {
				if (data === "[DONE]") streamFinished = true;
				return;
			}
			try {
				const parsed = JSON.parse(data);
				let chunk = "";
				if (typeof parsed.response === "string") {
					chunk = parsed.response;
				} else if (typeof parsed.choices?.[0]?.delta?.content === "string") {
					chunk = parsed.choices[0].delta.content;
				}
				if (chunk) {
					responseText += chunk;
					renderResponse();
				}
			} catch (error) {
				console.warn("TWIN AI: could not parse a stream event.", error);
			}
		}

		while (true) {
			const result = await reader.read();
			if (result.done) {
				buffer += decoder.decode();
				const finalEvents = consumeSseEvents(buffer + "\n\n");
				finalEvents.events.forEach(processEvent);
				break;
			}

			buffer += decoder.decode(result.value, { stream: true });
			const parsed = consumeSseEvents(buffer);
			buffer = parsed.buffer;
			parsed.events.forEach(processEvent);
			if (streamFinished) {
				try { await reader.cancel(); } catch (_) { /* Stream already closed. */ }
				break;
			}
		}

		if (responseText.trim()) {
			chatHistory.push({ role: "assistant", content: responseText });
		} else {
			assistantText.textContent = "Maaf, belum ada jawaban yang diterima. Silakan coba kirim ulang pertanyaanmu.";
		}
	} catch (error) {
		console.error("TWIN AI request failed:", error);
		assistantText.textContent = "Maaf, TWIN AI belum dapat memproses pesan ini. Periksa koneksi atau coba lagi beberapa saat.";
	} finally {
		typingIndicator.classList.remove("visible");
		isProcessing = false;
		userInput.disabled = false;
		sendButton.disabled = false;
		userInput.focus();
		chatWindow.scrollTop = chatWindow.scrollHeight;
	}
}

function consumeSseEvents(input) {
	let remaining = input.replace(/\r/g, "");
	const events = [];
	let boundary;

	while ((boundary = remaining.indexOf("\n\n")) !== -1) {
		const rawEvent = remaining.slice(0, boundary);
		remaining = remaining.slice(boundary + 2);

		const dataLines = rawEvent
			.split("\n")
			.filter(function (line) { return line.startsWith("data:"); })
			.map(function (line) { return line.slice(5).trimStart(); });

		if (dataLines.length) events.push(dataLines.join("\n"));
	}

	return { events: events, buffer: remaining };
}
