"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { MessageBubble } from "./message-bubble";
import { ChatInput } from "./chat-input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAnalytics, AnalyticsEvents } from "@/hooks/use-analytics";

interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
}

interface ChatPanelProps {
  conversationId?: string;
  initialMessages?: Array<{ role: "user" | "assistant"; content: string }>;
  loading?: boolean;
  initialMessage?: string | null;
}

export function ChatPanel({
  conversationId,
  initialMessages = [],
  loading = false,
  initialMessage,
}: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const [hasInitialized, setHasInitialized] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const { track } = useAnalytics();
  const sessionStartTime = useRef<number>(Date.now());

  const send = useCallback(
    async (content: string) => {
      const userMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: "user",
        content,
      };
      setMessages((m) => [...m, userMsg]);

      // Track message sent
      track(AnalyticsEvents.MESSAGE_SENT, {
        isQuestion: content.includes("?"),
        messageLength: content.length,
      });

      const placeholder: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: "",
      };
      setMessages((m) => [...m, placeholder]);
      setStreamingId(placeholder.id);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          body: JSON.stringify({
            messages: [...messages, userMsg].map(({ role, content }) => ({
              role,
              content,
            })),
            conversationId,
          }),
          signal: controller.signal,
        });
        if (!res.ok || !res.body) throw new Error("Request failed");
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let full = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          full += decoder.decode(value, { stream: true });
          setMessages((msgs) =>
            msgs.map((m) =>
              m.id === placeholder.id ? { ...m, content: full } : m
            )
          );
        }
      } catch (e: unknown) {
        if (controller.signal.aborted) {
          setMessages((msgs) =>
            msgs.map((m) =>
              m.id === placeholder.id
                ? { ...m, content: m.content + "\n[stopped]" }
                : m
            )
          );
        } else {
          const errorMessage = e instanceof Error ? e.message : "Unknown";
          setMessages((msgs) =>
            msgs.map((m) =>
              m.id === placeholder.id
                ? { ...m, content: "Error: " + errorMessage }
                : m
            )
          );
        }
      } finally {
        setStreamingId(null);
      }
    },
    [messages, conversationId, track]
  );

  const stop = () => {
    abortRef.current?.abort();
  };

  // Initialize messages from props or default message
  useEffect(() => {
    if (initialMessages.length > 0) {
      const formattedMessages: ChatMessage[] = initialMessages.map(
        (msg, index) => ({
          id: `${index}`,
          role: msg.role,
          content: msg.content,
        })
      );
      setMessages(formattedMessages);
      setHasInitialized(true);
    } else if (!loading && conversationId) {
      // Track conversation started for new conversations
      track(AnalyticsEvents.CONVERSATION_STARTED);

      setMessages([
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: "Hi! I'm your AI tutor. What would you like to learn today?",
        },
      ]);
      setHasInitialized(true);
    }
  }, [initialMessages, loading, conversationId, track]);

  // Handle initial message from welcome screen
  useEffect(() => {
    if (
      initialMessage &&
      hasInitialized &&
      messages.length === 1 &&
      !streamingId
    ) {
      // Only send if we have the default welcome message and no streaming
      send(initialMessage);
    }
  }, [initialMessage, hasInitialized, messages.length, streamingId, send]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Track session completion on unmount
  useEffect(() => {
    const startTime = sessionStartTime.current;
    return () => {
      const sessionDuration = Math.floor((Date.now() - startTime) / 1000);
      if (sessionDuration > 30) {
        // Only track sessions longer than 30 seconds
        track(AnalyticsEvents.SESSION_COMPLETED, {
          duration: sessionDuration,
          messageCount: messages.filter((m) => m.role === "user").length,
        });
      }
    };
  }, [track, messages]);

  return (
    <div className="flex h-full w-full flex-col">
      <div className="flex-1 overflow-hidden">
        <ScrollArea className="h-full px-4 py-4">
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="text-muted-foreground">
                  Loading conversation...
                </div>
              </div>
            ) : (
              messages.map((m) => (
                <MessageBubble
                  key={m.id}
                  role={m.role}
                  pending={m.id === streamingId && !m.content}
                >
                  <RichContent text={m.content} />
                </MessageBubble>
              ))
            )}
            <div ref={bottomRef} />
          </div>
        </ScrollArea>
      </div>
      <div className="border-t px-4 py-4 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto w-full max-w-3xl">
          <ChatInput onSend={send} streaming={!!streamingId} onStop={stop} />
        </div>
      </div>
    </div>
  );
}

// Basic markdown-ish formatting for code blocks & inline code without adding a heavy dependency
function RichContent({ text }: { text: string }) {
  if (!text) return null;
  const segments = tokenize(text);
  return (
    <div className="prose prose-sm dark:prose-invert max-w-none">
      {segments.map((seg, i) =>
        seg.type === "codeblock" ? (
          <pre
            key={i}
            className="overflow-x-auto rounded-md bg-muted p-3 text-xs leading-relaxed"
          >
            <code>{seg.content}</code>
          </pre>
        ) : seg.type === "inlinecode" ? (
          <code key={i} className="rounded bg-muted px-1 py-0.5 text-xs">
            {seg.content}
          </code>
        ) : (
          <span key={i}>{seg.content}</span>
        )
      )}
    </div>
  );
}

function tokenize(text: string): { type: string; content: string }[] {
  const lines = text.split(/\n/);
  const tokens: { type: string; content: string }[] = [];
  let inCode = false;
  let buffer: string[] = [];
  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      if (inCode) {
        tokens.push({ type: "codeblock", content: buffer.join("\n") });
        buffer = [];
        inCode = false;
      } else {
        inCode = true;
      }
      continue;
    }
    if (inCode) {
      buffer.push(line);
      continue;
    }
    // inline code
    const parts = line.split(/(`[^`]+`)/g);
    parts.forEach((p) => {
      if (!p) return;
      if (p.startsWith("`") && p.endsWith("`")) {
        tokens.push({ type: "inlinecode", content: p.slice(1, -1) });
      } else {
        tokens.push({ type: "text", content: p + "\n" });
      }
    });
  }
  return tokens;
}
