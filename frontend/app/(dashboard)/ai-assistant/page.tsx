"use client";

import { Bot, Send, Sparkles } from "lucide-react";
import * as React from "react";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "@/components/ui/toast";
import { askAssistant, type AIQueryResponse } from "@/lib/ai-assistant";
import { cn } from "@/lib/utils";

const prompts = [
  "How many students were allocated to each course?",
  "Which students did not receive their first preference?",
  "Which course had the highest rejection rate?",
  "Show category-wise allocation summary."
];

type Message = {
  role: "user" | "assistant";
  text: string;
};

export default function AiAssistantPage() {
  const [messages, setMessages] = React.useState<Message[]>([
    { role: "assistant", text: "I can translate natural-language questions into safe read-only SQL and return a summary, table, and chart." }
  ]);
  const [input, setInput] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [response, setResponse] = React.useState<AIQueryResponse | null>(null);

  async function submit(question: string) {
    if (!question.trim()) return;
    setIsLoading(true);
    setMessages((current) => [...current, { role: "user", text: question }]);

    try {
      const result = await askAssistant(question);
      setResponse(result);
      setMessages((current) => [...current, { role: "assistant", text: result.summary }]);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to reach the assistant service.";
      toast({ title: "Assistant request failed", description: message });
      setMessages((current) => [...current, { role: "assistant", text: "The assistant could not complete that request safely." }]);
    } finally {
      setIsLoading(false);
      setInput("");
    }
  }

  return (
    <>
      <PageHeader title="AI Assistant" description="Ask allocation questions in plain English and receive a safe summary, table, and chart." icon={Bot} />
      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <Card className="min-h-[640px]">
          <CardHeader>
            <CardTitle>Safe SQL Assistant</CardTitle>
            <CardDescription>Only read-only queries are executed. Results are summarized for admission officers.</CardDescription>
          </CardHeader>
          <CardContent className="flex min-h-[520px] flex-col">
            <div className="flex-1 space-y-4">
              {messages.map((message, index) => (
                <div key={`${message.role}-${index}`} className={cn("flex", message.role === "user" ? "justify-end" : "justify-start")}>
                  <div className={cn("max-w-[82%] rounded-lg px-4 py-3 text-sm leading-6", message.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground")}>
                    {message.text}
                  </div>
                </div>
              ))}
              {isLoading ? <div className="text-sm text-muted-foreground">Generating response...</div> : null}
            </div>
            <div className="mt-5 flex gap-2">
              <Input value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => event.key === "Enter" && submit(input)} placeholder="Ask about allocation, seat utilization, or course performance" />
              <Button size="icon" aria-label="Send prompt" onClick={() => submit(input)} disabled={isLoading}>
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Prompt Library</CardTitle><CardDescription>Try one of these admission reporting prompts</CardDescription></CardHeader>
            <CardContent className="space-y-2">
              {prompts.map((prompt) => (
                <Button key={prompt} variant="outline" className="w-full justify-start" onClick={() => submit(prompt)}>
                  <Sparkles className="mr-2 h-4 w-4 text-amber-600" />
                  {prompt}
                </Button>
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Latest Result</CardTitle><CardDescription>Structured output from the assistant</CardDescription></CardHeader>
            <CardContent className="space-y-3 text-sm leading-6 text-muted-foreground">
              {response ? (
                <>
                  <p>{response.summary}</p>
                  <Badge variant="slate">Safe SELECT query</Badge>
                  <div className="rounded-md border bg-muted/40 p-3 text-xs">{response.sql}</div>
                </>
              ) : (
                <p>Send a question to see a summary, table, and chart response.</p>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>AI Guardrails</CardTitle><CardDescription>Production reporting controls</CardDescription></CardHeader>
            <CardContent className="space-y-3 text-sm leading-6 text-muted-foreground">
              <p>Uses aggregated allocation context and avoids unnecessary personally identifiable information.</p>
              <p>Only SELECT statements are executed and destructive SQL is blocked.</p>
              <p>Responses are advisory and should be reviewed before publication.</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {response && response.table.length > 0 ? (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Assistant Table</CardTitle>
            <CardDescription>Rendered from the generated read-only query.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  {Object.keys(response.table[0]).map((key) => (
                    <TableHead key={key}>{key}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {response.table.map((row, index) => (
                  <TableRow key={`${Object.values(row).join("-")}-${index}`}>
                    {Object.values(row).map((value, valueIndex) => (
                      <TableCell key={`${index}-${valueIndex}`}>{String(value ?? "")}</TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : null}
    </>
  );
}

