import type { AIProvider, AITextRequest, AITextResult } from "./types";

const REQUEST_TIMEOUT_MS = 210_000;
const MAX_ATTEMPTS = 2;

export class LocalAIProvider implements AIProvider {
  readonly name = "ollama" as const;
  private readonly url =
    process.env.OLLAMA_URL ?? "http://127.0.0.1:11434/api/chat";
  private readonly model = process.env.OLLAMA_MODEL ?? "qwen2.5vl:3b";

  async generateText(args: AITextRequest): Promise<AITextResult> {
    let lastError: unknown;

    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(
        () => controller.abort(),
        REQUEST_TIMEOUT_MS,
      );

      try {
        const message: Record<string, unknown> = {
          role: "user",
          content: args.content,
        };
        if (args.image) message.images = [args.image];

        const response = await fetch(this.url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            model: this.model,
            stream: false,
            format: "json",
            keep_alive: "10m",
            messages: [message],
            options: {
              num_ctx: 8192,
              num_predict: args.maxTokens,
              temperature: 0.1,
            },
          }),
        });

        if (!response.ok) {
          const detail = (await response.text()).slice(0, 400);
          throw new Error(
            `Ollama ${args.label} failed (${response.status}): ${detail}`,
          );
        }

        const data = await response.json();
        const content = data?.message?.content;

        console.info(
          `GreenRoots local AI ${args.label}: ${JSON.stringify({
            attempt,
            done: data?.done,
            doneReason: data?.done_reason,
            promptEvalCount: data?.prompt_eval_count,
            evalCount: data?.eval_count,
            contentLength: typeof content === "string" ? content.length : 0,
          })}`,
        );

        if (typeof content === "string" && content.trim()) {
          return {
            content: content.trim(),
            finishReason: data?.done_reason,
            usage: {
              inputTokens: data?.prompt_eval_count,
              outputTokens: data?.eval_count,
            },
          };
        }

        throw new Error(
          `Ollama returned empty content during ${args.label}. Reason: ${data?.done_reason ?? "unknown"}.`,
        );
      } catch (error) {
        lastError = error;
        console.warn(
          `GreenRoots local AI ${args.label}, attempt ${attempt} failed:`,
          error,
        );

        if (error instanceof Error && error.name === "AbortError") {
          throw error;
        }
      } finally {
        clearTimeout(timer);
      }
    }

    throw lastError instanceof Error
      ? lastError
      : new Error(`Local AI could not complete ${args.label}.`);
  }
}
