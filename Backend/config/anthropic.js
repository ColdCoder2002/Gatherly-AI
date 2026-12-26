import Anthropic from "@anthropic-ai/sdk";
import ApiError from "../utils/ApiError.js";

const client = process.env.ANTHROPIC_API_KEY ? new Anthropic({ timeout: 60 * 1000 }) : null

// Starts a streamed completion. The system prompt sets the rules and the user
// prompt carries the data, so text typed by users stays separate from our rules.
export const streamText = ({ system, prompt }) => {
    if (!client) throw new ApiError(503, "AI features are not configured on this server")

    return client.beta.messages.stream({
        model: "claude-opus-5-6",
        // Includes the model's own thinking, so it is higher than the text needs.
        max_tokens: 8000,
        // Short marketing copy does not need deep reasoning; low keeps it fast.
        output_config: { effort: "low" },
        // If the model declines a request, a second model gets a try automatically.
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        system,
        messages: [{ role: "user", content: prompt }],
    })
}

export const toApiError = (error) => {
    if (error instanceof ApiError) return error
    console.error("AI request failed:", error.message)
    if (error instanceof Anthropic.RateLimitError) return new ApiError(429, "The AI service is busy. Please try again in a minute")
    return new ApiError(502, "The AI service did not respond. Please try again")
}
