import { apiRequest } from "@/lib/api";

export type AIQueryResponse = {
  summary: string;
  table: Array<Record<string, unknown>>;
  chart: Array<{ name: string; value: number }>;
  sql: string;
};

export function askAssistant(question: string) {
  return apiRequest<AIQueryResponse>("/ai-assistant/query", {
    method: "POST",
    body: JSON.stringify({ question })
  });
}
