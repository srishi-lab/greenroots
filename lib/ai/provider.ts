import type { AIProvider, AIProviderName } from "./types";
import { LocalAIProvider } from "./local";
import { OpenAIProvider } from "./openai";

export function getAIProvider(): AIProvider {
  const configured = (
    process.env.GREENROOTS_AI_PROVIDER ??
    process.env.GREENROOTS_AI_MODE ??
    "ollama"
  ).toLowerCase();

  switch (configured as AIProviderName) {
    case "ollama":
      return new LocalAIProvider();
    case "openai":
      return new OpenAIProvider();
    default:
      throw new Error(
        `Unsupported AI provider "${configured}". Use "ollama" or "openai".`,
      );
  }
}
