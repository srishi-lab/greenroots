export type AIProviderName = "ollama" | "openai";

export type AITextRequest = {
  content: string;
  image?: string; // Base64 image bytes without a data-URL prefix.
  imageMimeType?: "image/jpeg" | "image/png" | "image/webp";
  maxTokens: number;
  label: string;
};

export type AITextResult = {
  content: string;
  finishReason?: string;
  usage?: {
    inputTokens?: number;
    outputTokens?: number;
  };
};

export interface AIProvider {
  readonly name: AIProviderName;
  generateText(request: AITextRequest): Promise<AITextResult>;
}
