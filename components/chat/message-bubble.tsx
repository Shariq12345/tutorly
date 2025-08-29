import { cn } from "@/lib/utils";
import { ReactNode } from "react";

export interface MessageBubbleProps {
  role: "user" | "assistant" | "system";
  children: ReactNode;
  pending?: boolean;
}

export function MessageBubble({ role, children, pending }: MessageBubbleProps) {
  const isUser = role === "user";
  const isAssistant = role === "assistant";
  return (
    <div
      className={cn(
        "group relative w-full flex",
        isUser ? "justify-end" : "justify-start"
      )}
    >
      <div
        className={cn(
          "max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ring-1",
          "backdrop-blur supports-[backdrop-filter]:bg-background/70",
          isUser &&
            "bg-gradient-to-br from-primary/90 to-primary text-primary-foreground ring-primary/40",
          isAssistant &&
            "bg-muted/60 dark:bg-muted/50 ring-border/60 text-foreground",
          role === "system" &&
            "bg-secondary/60 ring-secondary/40 text-secondary-foreground",
          pending && "animate-pulse"
        )}
      >
        {children}
      </div>
    </div>
  );
}
