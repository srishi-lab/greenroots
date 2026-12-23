import OpenAI from "openai";
import type { AIProvider, AITextRequest, AITextResult } from "./types";

const REQUEST_TIMEOUT_MS = 210_000;

export class OpenAIProvider implements AIProvider {
  readonly name = "openai" as const;

  private readonly client: OpenAI;
  private readonly model: string;

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error("OPENAI_API_KEY is required when using OpenAI.");
    }

    this.client = new OpenAI({
      apiKey,
      timeout: REQUEST_TIMEOUT_MS,
      maxRetries: 1,
    });
    this.model = process.env.OPENAI_MODEL ?? "gpt-4.1-mini";
  }

  async generateText(request: AITextRequest): Promise<AITextResult> {
    const content: OpenAI.Responses.ResponseInputContent[] = [
      { type: "input_text", text: request.content },
    ];

    if (request.image) {
      const mimeType = request.imageMimeType ?? "image/jpeg";
      content.push({
        type: "input_image",
        image_url: `data:${mimeType};base64,${request.image}`,
        detail: "high",
      });
    }

    const response = await this.client.responses.create({
      model: this.model,
      input: [{ role: "user", content }],
      text: { format: { type: "json_object" } },
      max_output_tokens: request.maxTokens,
    });

    const output = response.output_text?.trim();
    if (!output) {
      throw new Error(`OpenAI returned empty content during ${request.label}.`);
    }

    return {
      content: output,
      finishReason: response.status,
      usage: {
        inputTokens: response.usage?.input_tokens,
        outputTokens: response.usage?.output_tokens,
      },
    };
  }
}
